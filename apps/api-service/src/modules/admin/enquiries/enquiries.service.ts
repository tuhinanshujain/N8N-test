import {
  BadRequestException,
  ConflictException,
  InternalServerErrorException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { createHash, randomBytes } from "crypto";
import type { Request } from "express";
import { KeycloakUser } from "../../../common/auth/keycloak/types";
import { normalizeEmail, normalizePhone, encryptString, decryptString, hmacHash } from "../../../common/crypto/enquiry-crypto";
import { EnquiryPrismaService } from "../../../common/prisma/enquiry-prisma.service";
import { PrismaService } from "../../../common/prisma/prisma.service";
import { EnquiryMinioService } from "../../../common/storage/enquiry-minio.service";
import type { CreateEnquiryInput } from "./dto/create-enquiry.schema";
import type { UpdateEnquiryStatusInput, UpdateEnquiryTravelInput } from "./dto/update-enquiry-status.schema";

type ListEnquiriesParams = {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  priority?: string;
  assignedUserId?: string;
};

type FollowUpCreateInput = {
  scheduledAt?: string;
  channel?: string;
  title?: string;
  notes?: string;
  assignedUserId?: string;
};

type FollowUpUpdateInput = {
  scheduledAt?: string;
  channel?: string;
  title?: string;
  notes?: string;
  assignedUserId?: string | null;
};

type EnquiryAssigneesUpdateInput = {
  assignedUserIds?: string[];
};

type EnquiryNoteCreateInput = {
  note?: string;
};

type EnquiryPriorityUpdateInput = {
  priority?: string;
};

type ProposalItemInput = {
  sortOrder?: number;
  type?: string;
  title?: string;
  description?: string;
  quantity?: number;
  unitPrice?: number;
  taxPercent?: number;
  meta?: unknown;
};

type ProposalCreateInput = {
  title?: string;
  currency?: string;
  notes?: string;
  items?: ProposalItemInput[];
};

type ProposalUpdateInput = {
  title?: string;
  currency?: string;
  notes?: string;
  status?: string;
};

type ProposalItemsReplaceInput = {
  items?: ProposalItemInput[];
};

type ProposalSendInput = {
  expiresInDays?: number;
};

type DocumentPresignInput = {
  fileName?: string;
  contentType?: string;
  sizeBytes?: number;
  category?: string;
};

type DocumentFinalizeInput = {
  objectKey?: string;
  fileName?: string;
  contentType?: string;
  sizeBytes?: number;
  category?: string;
};

type TenantScope = {
  tenantId: string;
  branchId?: string;
};

const PHONE_DETECTION_REGEX = /^[+\d()\s-]{6,}$/;
const EMAIL_DETECTION_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FOLLOW_UP_STATUSES = new Set(["PENDING", "DONE", "CANCELLED"]);
const FOLLOW_UP_CHANNELS = new Set(["Call", "WhatsApp", "Email", "Meeting", "Other"]);
const PROPOSAL_STATUSES = new Set(["DRAFT", "SENT", "ACCEPTED", "DECLINED", "CANCELLED"]);
const PROPOSAL_ITEM_TYPES = new Set(["HOTEL", "TRANSFER", "ACTIVITY", "PACKAGE", "FLIGHT", "OTHER"]);
const DOCUMENT_CATEGORIES = new Set(["GENERAL", "ID_PROOF", "PASSPORT", "VISA", "PAYMENT", "OTHER"]);
const PROPOSAL_STATUS_TRANSITIONS: Record<string, string[]> = {
  DRAFT: ["DRAFT", "SENT", "CANCELLED"],
  SENT: ["SENT", "ACCEPTED", "DECLINED", "CANCELLED"],
  ACCEPTED: ["ACCEPTED"],
  DECLINED: ["DECLINED"],
  CANCELLED: ["CANCELLED"],
};

@Injectable()
export class EnquiriesService {
  constructor(
    private readonly enquiryPrisma: EnquiryPrismaService,
    private readonly prisma: PrismaService,
    private readonly enquiryMinio: EnquiryMinioService
  ) {}

  private get client(): any {
    return this.enquiryPrisma as any;
  }

  private resolveTenantScope(req: Request): TenantScope {
    const tenantHeader = req.headers["x-tenant-id"];
    const rawTenantId = Array.isArray(tenantHeader) ? tenantHeader[0] : tenantHeader;
    const tenantId = typeof rawTenantId === "string" ? rawTenantId.trim() : "";
    if (!tenantId) {
      throw new BadRequestException("x-tenant-id header is required");
    }

    if (req.tenantId && req.tenantId !== tenantId) {
      throw new ForbiddenException("Tenant mismatch");
    }

    const branchHeader = req.headers["x-branch-id"];
    const rawBranchId = Array.isArray(branchHeader) ? branchHeader[0] : branchHeader;
    const branchId = typeof rawBranchId === "string" ? rawBranchId.trim() : "";

    return {
      tenantId,
      branchId: branchId || undefined,
    };
  }

  private looksLikePhone(value: string) {
    return PHONE_DETECTION_REGEX.test(value);
  }

  private looksLikeEmail(value: string) {
    return EMAIL_DETECTION_REGEX.test(value);
  }

  private parseDate(value?: string) {
    if (!value) {
      return undefined;
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException(`Invalid date: ${value}`);
    }
    return date;
  }

  private normalizeAndHashIdentity(input: { phone?: string; email?: string }) {
    const normalizedPhone = input.phone ? normalizePhone(input.phone) : undefined;
    const normalizedEmail = input.email ? normalizeEmail(input.email) : undefined;
    const phoneHash = normalizedPhone ? hmacHash(normalizedPhone) : undefined;
    const emailHash = normalizedEmail ? hmacHash(normalizedEmail) : undefined;
    return { normalizedPhone, normalizedEmail, phoneHash, emailHash };
  }

  private uniqueUserIds(input: { assignedUserId?: string; assignedUserIds?: string[] }) {
    const values = [...(input.assignedUserIds || []), input.assignedUserId]
      .map((value) => (value || "").trim())
      .filter(Boolean);
    return Array.from(new Set(values));
  }

  private decryptOptional(value?: string | null) {
    if (!value) {
      return undefined;
    }
    return decryptString(value);
  }

  private parseActivityMeta(meta: unknown) {
    if (!meta || typeof meta !== "object" || Array.isArray(meta)) {
      return {} as Record<string, any>;
    }
    return { ...(meta as Record<string, any>) };
  }

  private defaultActivityMessage(type: string, meta: Record<string, any>, note?: string) {
    if (type === "STATUS_CHANGED") {
      return `Status changed to ${meta.to || "updated"}`;
    }
    if (type === "FOLLOWUP_CREATED") {
      return "Follow-up created";
    }
    if (type === "FOLLOWUP_RESCHEDULED") {
      return "Follow-up rescheduled";
    }
    if (type === "FOLLOWUP_DONE") {
      return "Follow-up completed";
    }
    if (type === "FOLLOWUP_CANCELLED") {
      return "Follow-up cancelled";
    }
    if (type === "ASSIGNEES_UPDATED") {
      return "Assignees updated";
    }
    if (type === "NOTE_ADDED") {
      return note ? "Note added" : "Activity note added";
    }
    if (type === "PRIORITY_CHANGED") {
      return `Priority changed to ${meta.to || "updated"}`;
    }
    if (type === "PROPOSAL_CREATED") {
      return "Proposal created";
    }
    if (type === "PROPOSAL_UPDATED") {
      return "Proposal updated";
    }
    if (type === "PROPOSAL_SENT") {
      return "Proposal sent";
    }
    if (type === "PROPOSAL_STATUS_CHANGED") {
      return `Proposal status changed to ${meta.toStatus || meta.to || "updated"}`;
    }
    if (type === "DOCUMENT_UPLOADED") {
      return "Document uploaded";
    }
    if (type === "DOCUMENT_DELETED") {
      return "Document deleted";
    }
    return type
      .split("_")
      .map((part) => (part ? `${part[0]}${part.slice(1).toLowerCase()}` : part))
      .join(" ");
  }

  private toActivityItem(activity: any) {
    const meta = this.parseActivityMeta(activity.meta);
    let decryptedNote: string | undefined;
    if (typeof meta.noteEnc === "string" && meta.noteEnc.trim()) {
      decryptedNote = this.decryptOptional(meta.noteEnc);
      delete meta.noteEnc;
      if (decryptedNote) {
        meta.note = decryptedNote;
      }
    }

    return {
      id: activity.id,
      type: activity.type,
      message: activity.message || this.defaultActivityMessage(activity.type, meta, decryptedNote),
      createdAt: activity.createdAt,
      actorUserId: activity.actorUserId,
      meta,
    };
  }

  private normalizeFollowUpStatus(status?: string) {
    if (!status) {
      return undefined;
    }
    const normalized = status.trim().toUpperCase();
    if (!normalized) {
      return undefined;
    }
    if (!FOLLOW_UP_STATUSES.has(normalized)) {
      throw new BadRequestException("Invalid followup status");
    }
    return normalized;
  }

  private normalizeFollowUpChannel(channel?: string | null) {
    const raw = (channel || "Call").trim();
    if (!raw) {
      return "Call";
    }
    const found = Array.from(FOLLOW_UP_CHANNELS).find((item) => item.toLowerCase() === raw.toLowerCase());
    if (!found) {
      throw new BadRequestException("Invalid followup channel");
    }
    return found;
  }

  private trimOptional(value?: string | null) {
    if (typeof value !== "string") {
      return undefined;
    }
    const trimmed = value.trim();
    return trimmed || undefined;
  }

  private roundCurrency(value: number) {
    return Math.round(value * 100) / 100;
  }

  private normalizeProposalStatus(status?: string | null) {
    const normalized = (status || "").trim().toUpperCase();
    if (!normalized) {
      return undefined;
    }
    if (!PROPOSAL_STATUSES.has(normalized)) {
      throw new BadRequestException("Invalid proposal status");
    }
    return normalized;
  }

  private normalizeProposalItemType(type?: string | null) {
    const normalized = (type || "").trim().toUpperCase();
    if (!normalized) {
      throw new BadRequestException("Proposal item type is required");
    }
    if (!PROPOSAL_ITEM_TYPES.has(normalized)) {
      throw new BadRequestException(`Invalid proposal item type: ${type}`);
    }
    return normalized;
  }

  private normalizeDocumentCategory(category?: string | null) {
    const normalized = (category || "GENERAL").trim().toUpperCase();
    if (!DOCUMENT_CATEGORIES.has(normalized)) {
      throw new BadRequestException("Invalid document category");
    }
    return normalized;
  }

  private normalizeCurrency(currency?: string | null) {
    const trimmed = (currency || "").trim();
    return trimmed ? trimmed.toUpperCase() : undefined;
  }

  private normalizeProposalItems(items: ProposalItemInput[]) {
    return items.map((item, index) => {
      const title = this.trimOptional(item.title);
      if (!title) {
        throw new BadRequestException("Proposal item title is required");
      }

      const quantity = Number(item.quantity ?? 1);
      const unitPrice = Number(item.unitPrice ?? 0);
      const taxPercent = Number(item.taxPercent ?? 0);

      if (!Number.isFinite(quantity) || quantity <= 0) {
        throw new BadRequestException("Proposal item quantity must be greater than 0");
      }
      if (!Number.isFinite(unitPrice) || unitPrice < 0) {
        throw new BadRequestException("Proposal item unitPrice must be 0 or greater");
      }
      if (!Number.isFinite(taxPercent) || taxPercent < 0) {
        throw new BadRequestException("Proposal item taxPercent must be 0 or greater");
      }

      const lineAmount = quantity * unitPrice;
      const taxAmount = lineAmount * (taxPercent / 100);
      const total = this.roundCurrency(lineAmount + taxAmount);

      return {
        sortOrder: Number.isInteger(item.sortOrder) ? Number(item.sortOrder) : index,
        type: this.normalizeProposalItemType(item.type),
        title,
        descriptionEnc: this.trimOptional(item.description)
          ? encryptString(this.trimOptional(item.description) as string)
          : null,
        quantity,
        unitPrice,
        taxPercent,
        total,
        meta: item.meta ?? null,
      };
    });
  }

  private computeProposalTotals(items: Array<{ total: number }>) {
    return this.roundCurrency(items.reduce((sum, item) => sum + Number(item.total || 0), 0));
  }

  private ensureProposalTransition(fromStatus: string, toStatus: string) {
    const allowed = PROPOSAL_STATUS_TRANSITIONS[fromStatus] || [fromStatus];
    if (!allowed.includes(toStatus)) {
      throw new BadRequestException(`Invalid proposal status transition from ${fromStatus} to ${toStatus}`);
    }
  }

  private hashToken(token: string) {
    return createHash("sha256").update(token).digest("hex");
  }

  private buildProposalShareUrl(proposalId: string, token: string) {
    const base =
      (process.env.PUBLIC_APP_URL || process.env.ADMIN_APP_BASE_URL || "").trim().replace(/\/+$/, "");
    if (!base) {
      return null;
    }
    return `${base}/proposal/${proposalId}?t=${token}`;
  }

  private serializeProposalItem(item: any) {
    return {
      id: item.id,
      proposalId: item.proposalId,
      sortOrder: item.sortOrder,
      type: item.type,
      title: item.title,
      description: this.decryptOptional(item.descriptionEnc),
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      taxPercent: item.taxPercent,
      total: item.total,
      meta: item.meta ?? null,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };
  }

  private serializeProposalSummary(proposal: any) {
    return {
      id: proposal.id,
      tenantId: proposal.tenantId,
      enquiryId: proposal.enquiryId,
      branchId: proposal.branchId,
      title: proposal.title,
      status: proposal.status,
      currency: proposal.currency,
      totalAmount: proposal.totalAmount,
      createdByUserId: proposal.createdByUserId,
      sentByUserId: proposal.sentByUserId,
      sentAt: proposal.sentAt,
      acceptedAt: proposal.acceptedAt,
      declinedAt: proposal.declinedAt,
      createdAt: proposal.createdAt,
      updatedAt: proposal.updatedAt,
    };
  }

  private serializeProposalDetail(proposal: any) {
    return {
      ...this.serializeProposalSummary(proposal),
      notes: this.decryptOptional(proposal.notesEnc),
      items: (proposal.items || []).map((item: any) => this.serializeProposalItem(item)),
    };
  }

  private serializeDocument(document: any) {
    return {
      id: document.id,
      tenantId: document.tenantId,
      enquiryId: document.enquiryId,
      branchId: document.branchId,
      category: document.category,
      fileName: document.fileName,
      contentType: document.contentType,
      sizeBytes: document.sizeBytes,
      objectKey: document.objectKey,
      uploadedByUserId: document.uploadedByUserId,
      createdAt: document.createdAt,
    };
  }

  private async findScopedProposal(req: Request, enquiryId: string, proposalId: string) {
    const { tenantId, branchId, enquiry } = await this.findScopedEnquiry(req, enquiryId);
    const proposal = await this.client.enquiryProposal.findFirst({
      where: {
        id: proposalId,
        enquiryId: enquiry.id,
        tenantId,
        ...(branchId ? { branchId } : {}),
      },
      include: {
        items: {
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        },
      },
    });

    if (!proposal) {
      throw new NotFoundException("Proposal not found");
    }

    return { tenantId, branchId, enquiry, proposal };
  }

  private async findScopedDocument(req: Request, enquiryId: string, documentId: string) {
    const { tenantId, branchId, enquiry } = await this.findScopedEnquiry(req, enquiryId);
    const document = await this.client.enquiryDocument.findFirst({
      where: {
        id: documentId,
        enquiryId: enquiry.id,
        tenantId,
        ...(branchId ? { branchId } : {}),
      },
    });

    if (!document) {
      throw new NotFoundException("Document not found");
    }

    return { tenantId, branchId, enquiry, document };
  }

  private async findScopedEnquiry(req: Request, enquiryId: string) {
    const { tenantId, branchId } = this.resolveTenantScope(req);
    const enquiry = await this.client.enquiry.findFirst({
      where: {
        id: enquiryId,
        tenantId,
      },
      select: {
        id: true,
        tenantId: true,
        branchId: true,
        priority: true,
        status: true,
      },
    });

    if (!enquiry) {
      throw new NotFoundException("Enquiry not found");
    }

    return { tenantId, branchId, enquiry };
  }

  private serializeFollowUp(record: any) {
    return {
      id: record.id,
      tenantId: record.tenantId,
      enquiryId: record.enquiryId,
      scheduledAt: record.scheduledAt,
      channel: record.channel,
      title: record.title,
      notes: this.decryptOptional(record.notesEnc),
      assignedUserId: record.assignedUserId,
      status: record.status,
      doneAt: record.doneAt,
      createdByUserId: record.createdByUserId,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }

  private async refreshNextFollowUpAt(enquiryId: string, tenantId: string) {
    const now = new Date();
    const nextFollowUp = await this.client.enquiryFollowUp.findFirst({
      where: {
        enquiryId,
        tenantId,
        status: "PENDING",
        scheduledAt: {
          gte: now,
        },
      },
      orderBy: {
        scheduledAt: "asc",
      },
      select: {
        scheduledAt: true,
      },
    });

    await this.client.enquiry.update({
      where: { id: enquiryId },
      data: {
        followUpAt: nextFollowUp?.scheduledAt || null,
      },
    });
  }

  private toListItem(record: any) {
    const assignedUsers = (record.assignees || []).filter((item: any) => item?.isActive !== false);
    const customerName = this.decryptOptional(record.customerNameEnc) || "";
    const customerPhone = this.decryptOptional(record.customerPhoneEnc) || "";
    const customerEmail = this.decryptOptional(record.customerEmailEnc);
    const lastActivityAt = record.activities?.[0]?.createdAt || null;

    return {
      id: record.id,
      tenantId: record.tenantId,
      agencyId: record.agencyId,
      branchId: record.branchId,
      enquiryNumber: record.enquiryNumber,
      status: record.status,
      priority: record.priority,
      title: record.title,
      destination: record.destination,
      travelDateStart: record.travelDateStart,
      travelDateEnd: record.travelDateEnd,
      flexibleDates: record.flexibleDates,
      nights: record.nights,
      days: record.days,
      adultCount: record.adultCount,
      childCount: record.childCount,
      infantCount: record.infantCount,
      budget: record.budget,
      budgetCurrency: record.budgetCurrency,
      tripType: record.tripType,
      travelType: record.travelType,
      source: record.leadSource,
      leadSource: record.leadSource,
      tags: record.tags || [],
      followUpAt: record.followUpAt,
      followUpDate: record.followUpAt,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
      customerName,
      customerPhone,
      customerEmail,
      clientName: customerName,
      phone: customerPhone,
      email: customerEmail,
      assignedCount: record.assignedCount ?? assignedUsers.length,
      assignedUsers: assignedUsers.map((item: any) => ({ userId: item.userId })),
      assignedUserIds: assignedUsers.map((item: any) => item.userId),
      assignedTo: assignedUsers[0] ? { id: assignedUsers[0].userId, name: assignedUsers[0].userId } : null,
      lastActivityAt,
    };
  }

  private toDetailItem(record: any, relatedEnquiries: any[]) {
    const base = this.toListItem(record);
    const preferredDestinations = typeof record.destination === "string"
      ? record.destination
          .split(",")
          .map((entry: string) => entry.trim())
          .filter(Boolean)
      : [];
    return {
      ...base,
      alternatePhone: this.decryptOptional(record.alternatePhoneEnc),
      customerAddress: this.decryptOptional(record.customerAddressEnc),
      companyName: this.decryptOptional(record.companyNameEnc),
      notes: this.decryptOptional(record.notesEnc),
      specialRequests: this.decryptOptional(record.specialRequestsEnc),
      preferredDestinations: preferredDestinations.length ? preferredDestinations : undefined,
      relatedEnquiries,
      activities: (record.activities || []).map((activity: any) => this.toActivityItem(activity)),
      assignees: (record.assignees || []).map((assignee: any) => ({
        id: assignee.id,
        userId: assignee.userId,
        assignedByUserId: assignee.assignedByUserId,
        assignedAt: assignee.assignedAt,
        isActive: assignee.isActive,
      })),
    };
  }

  private async assertPermission(user: KeycloakUser, tenantId: string, permissionKey: string) {
    const dbUser = await this.prisma.user.findUnique({
      where: { keycloakSub: user.sub },
      select: { agencyId: true, role: true, status: true },
    });

    if (!dbUser) {
      throw new UnauthorizedException("User not found");
    }

    if (dbUser.status === "DISABLED") {
      throw new ForbiddenException("User disabled");
    }

    if (dbUser.agencyId !== tenantId) {
      throw new ForbiddenException("Tenant mismatch");
    }

    if (dbUser.role === "AGENCY_OWNER" || dbUser.role === "SUPERADMIN") {
      return;
    }

    const assignments = await this.prisma.userRoleAssignment.findMany({
      where: { agencyId: tenantId, userId: user.sub },
      include: {
        role: {
          include: {
            permissions: {
              include: {
                permission: {
                  select: { key: true },
                },
              },
            },
          },
        },
      },
    });

    const permissionSet = new Set(
      assignments.flatMap((assignment) =>
        assignment.role.permissions.map((permissionLink) => permissionLink.permission.key)
      )
    );

    if (!permissionSet.has(permissionKey)) {
      throw new ForbiddenException("Insufficient permissions");
    }
  }

  private async assertAnyPermission(user: KeycloakUser, tenantId: string, permissionKeys: string[]) {
    const uniqueKeys = Array.from(new Set(permissionKeys.filter(Boolean)));
    if (!uniqueKeys.length) {
      return;
    }

    let lastError: unknown;
    for (const key of uniqueKeys) {
      try {
        await this.assertPermission(user, tenantId, key);
        return;
      } catch (error) {
        lastError = error;
      }
    }

    throw lastError instanceof Error ? lastError : new ForbiddenException("Insufficient permissions");
  }

  private async ensureValidAssignees(tenantId: string, assignedUserIds: string[]) {
    if (!assignedUserIds.length) {
      return;
    }
    const matchedUsers = await this.prisma.user.findMany({
      where: {
        agencyId: tenantId,
        keycloakSub: { in: assignedUserIds },
        status: { not: "DISABLED" },
      },
      select: { keycloakSub: true },
    });

    const found = new Set(matchedUsers.map((user) => user.keycloakSub));
    const missing = assignedUserIds.filter((userId) => !found.has(userId));
    if (missing.length) {
      throw new BadRequestException({
        message: "Some assigned users are invalid for this tenant",
        invalidUserIds: missing,
      });
    }
  }

  async listEnquiries(req: Request, _params: ListEnquiriesParams) {
    // FORCE: Always return ALL enquiries for the tenant, no filters, no pagination
    const { tenantId } = this.resolveTenantScope(req);
    const allEnquiries = await this.client.enquiry.findMany({
      where: { tenantId },
      orderBy: { createdAt: "asc" },
      include: {
        assignees: {
          where: { isActive: true },
          select: { userId: true, isActive: true },
        },
        activities: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: { createdAt: true },
        },
      },
    });
    return {
      items: allEnquiries.map((enquiry: any) => this.toListItem(enquiry)),
      total: allEnquiries.length,
      meta: {
        page: 1,
        limit: allEnquiries.length,
        totalPages: 1,
      },
    };
  }

  async getEnquiryById(req: Request, enquiryId: string) {
    const { tenantId } = this.resolveTenantScope(req);
    const where: Record<string, any> = { id: enquiryId, tenantId };

    const enquiry = await this.client.enquiry.findFirst({
      where,
      include: {
        assignees: {
          where: { isActive: true },
          select: {
            id: true,
            userId: true,
            assignedByUserId: true,
            assignedAt: true,
            isActive: true,
          },
        },
        activities: {
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            type: true,
            message: true,
            meta: true,
            actorUserId: true,
            createdAt: true,
          },
        },
      },
    });

    if (!enquiry) {
      throw new NotFoundException("Enquiry not found");
    }

    const relatedEnquiries = await this.client.enquiry.findMany({
      where: {
        tenantId,
        clientKey: enquiry.clientKey,
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        status: true,
        createdAt: true,
      },
    });

    return this.toDetailItem(enquiry, relatedEnquiries);
  }

  async createEnquiry(req: Request, user: KeycloakUser, input: CreateEnquiryInput) {
    const { tenantId, branchId } = this.resolveTenantScope(req);
    const assignedUserIds = this.uniqueUserIds(input);

    if (assignedUserIds.length) {
      await this.assertPermission(user, tenantId, "enquiry.assign");
      await this.ensureValidAssignees(tenantId, assignedUserIds);
    }

    const { normalizedPhone, normalizedEmail, phoneHash, emailHash } = this.normalizeAndHashIdentity({
      phone: input.customerPhone,
      email: input.customerEmail,
    });

    // Check for existing phoneHash and emailHash to avoid unique constraint violations
    let finalPhoneHash = phoneHash;
    let finalEmailHash = emailHash;

    if (phoneHash) {
      const existingPhone = await this.client.enquiry.findFirst({
        where: { tenantId, phoneHash },
        select: { id: true },
      });
      if (existingPhone) {
        finalPhoneHash = null; // Don't set phoneHash if it would conflict
      }
    }

    if (emailHash) {
      const existingEmail = await this.client.enquiry.findFirst({
        where: { tenantId, emailHash },
        select: { id: true },
      });
      if (existingEmail) {
        finalEmailHash = null; // Don't set emailHash if it would conflict
      }
    }

    const title =
      input.title?.trim() ||
      input.destination?.trim() ||
      (input.customerName.trim() ? `${input.customerName.trim()} Enquiry` : "New Enquiry");

    // Generate next enquiry id
    const lastEnquiry = await this.client.enquiry.findFirst({
      where: { tenantId, id: { startsWith: 'ENQ-' } },
      orderBy: { id: 'desc' },
      select: { id: true },
    });

    let nextNumber = 1;
    if (lastEnquiry?.id) {
      const lastNum = parseInt(lastEnquiry.id.replace('ENQ-', ''));
      nextNumber = lastNum + 1;
    }

    let id: string;
    let attempts = 0;
    do {
      id = `ENQ-${String(nextNumber).padStart(4, '0')}`;
      const existing = await this.client.enquiry.findUnique({
        where: { id },
        select: { id: true },
      });
      if (!existing) break;
      nextNumber++;
      attempts++;
    } while (attempts < 100); // Prevent infinite loop

    if (attempts >= 100) {
      throw new InternalServerErrorException('Unable to generate unique enquiry ID');
    }

    const created = await this.client.enquiry.create({
      data: {
        id,
        tenantId,
        agencyId: input.agencyId || tenantId,
        branchId: input.branchId || branchId || null,
        status: input.status || "New",
        priority: input.priority || null,
        title,
        assignedCount: assignedUserIds.length,
        phoneHash: finalPhoneHash || null,
        emailHash: finalEmailHash || null,
        normalizedPhone: normalizedPhone || null,
        normalizedEmail: normalizedEmail || null,
        customerNameEnc: encryptString(input.customerName),
        customerPhoneEnc: encryptString(input.customerPhone || ""),
        customerEmailEnc: input.customerEmail ? encryptString(input.customerEmail) : null,
        alternatePhoneEnc: input.alternatePhone ? encryptString(input.alternatePhone) : null,
        customerAddressEnc: input.customerAddress ? encryptString(input.customerAddress) : null,
        companyNameEnc: input.companyName ? encryptString(input.companyName) : null,
        notesEnc: input.notes ? encryptString(input.notes) : null,
        specialRequestsEnc: input.specialRequests ? encryptString(input.specialRequests) : null,
        destination: input.destination || null,
        travelDateStart: this.parseDate(input.travelDateStart) || null,
        travelDateEnd: this.parseDate(input.travelDateEnd) || null,
        flexibleDates: Boolean(input.flexibleDates),
        nights: input.nights ?? null,
        days: input.days ?? null,
        adultCount: input.adultCount ?? 0,
        childCount: input.childCount ?? 0,
        infantCount: input.infantCount ?? 0,
        budget: input.budget ?? null,
        budgetCurrency: input.budgetCurrency || null,
        tripType: input.tripType || null,
        travelType: input.travelType || null,
        leadSource: input.leadSource || null,
        tags: input.tags || [],
        followUpAt: this.parseDate(input.followUpDate) || null,
        clientKey: finalPhoneHash || finalEmailHash || "anon:pending",
      },
      select: { id: true, clientKey: true },
    });

    if (created.clientKey === "anon:pending") {
      await this.client.enquiry.update({
        where: { id: created.id },
        data: { clientKey: `anon:${created.id}` },
      });
    }

    if (assignedUserIds.length) {
      await this.client.enquiryAssignee.createMany({
        data: assignedUserIds.map((userId) => ({
          enquiryId: created.id,
          userId,
          assignedByUserId: user.sub,
          isActive: true,
        })),
      });
    }

    await this.client.enquiryActivity.create({
      data: {
        enquiryId: created.id,
        type: "CREATED",
        message: "Enquiry created",
        actorUserId: user.sub,
        meta: {
          status: input.status || "New",
        },
      },
    });

    if (assignedUserIds.length) {
      await this.client.enquiryActivity.create({
        data: {
          enquiryId: created.id,
          type: "ASSIGNED",
          message: "Enquiry assigned",
          actorUserId: user.sub,
          meta: {
            assignedUserIds,
          },
        },
      });
    }

    return this.getEnquiryById(req, created.id);
  }

  async updateEnquiryStatus(req: Request, user: KeycloakUser, enquiryId: string, input: UpdateEnquiryStatusInput) {
    const { tenantId, branchId } = this.resolveTenantScope(req);
    const where: Record<string, any> = { id: enquiryId, tenantId };
    if (branchId) {
      where.branchId = branchId;
    }

    const existing = await this.client.enquiry.findFirst({
      where,
      select: { id: true, status: true },
    });

    if (!existing) {
      throw new NotFoundException("Enquiry not found");
    }

    await this.client.enquiry.update({
      where: { id: existing.id },
      data: { status: input.status },
    });

    const note = input.note?.trim();
    await this.client.enquiryActivity.create({
      data: {
        enquiryId: existing.id,
        type: "STATUS_CHANGED",
        message: `Status changed to ${input.status}`,
        actorUserId: user.sub,
        meta: {
          from: existing.status,
          to: input.status,
          noteEnc: note ? encryptString(note) : undefined,
        },
      },
    });

    return this.getEnquiryById(req, existing.id);
  }

  async getEnquiryActivity(req: Request, enquiryId: string) {
    const { enquiry } = await this.findScopedEnquiry(req, enquiryId);
    const activities = await this.client.enquiryActivity.findMany({
      where: {
        enquiryId: enquiry.id,
      },
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        type: true,
        message: true,
        meta: true,
        actorUserId: true,
        createdAt: true,
      },
    });

    return {
      items: activities.map((item: any) => this.toActivityItem(item)),
    };
  }

  async listFollowUps(req: Request, enquiryId: string, status?: string) {
    const { tenantId, enquiry } = await this.findScopedEnquiry(req, enquiryId);
    const normalizedStatus = this.normalizeFollowUpStatus(status);

    const followUps = await this.client.enquiryFollowUp.findMany({
      where: {
        enquiryId: enquiry.id,
        tenantId,
        ...(normalizedStatus ? { status: normalizedStatus } : {}),
      },
      orderBy: [{ scheduledAt: "asc" }, { createdAt: "desc" }],
    });

    return {
      items: followUps.map((record: any) => this.serializeFollowUp(record)),
    };
  }

  async createFollowUp(req: Request, user: KeycloakUser, enquiryId: string, input: FollowUpCreateInput) {
    const { tenantId, enquiry } = await this.findScopedEnquiry(req, enquiryId);
    const scheduledAt = this.parseDate(input.scheduledAt);
    if (!scheduledAt) {
      throw new BadRequestException("scheduledAt is required");
    }

    const assignedUserId = this.trimOptional(input.assignedUserId);
    if (assignedUserId) {
      await this.ensureValidAssignees(tenantId, [assignedUserId]);
    }

    const title = this.trimOptional(input.title);
    const notes = this.trimOptional(input.notes);
    const channel = this.normalizeFollowUpChannel(input.channel);

    const created = await this.client.enquiryFollowUp.create({
      data: {
        tenantId,
        enquiryId: enquiry.id,
        scheduledAt,
        channel,
        title: title || null,
        notesEnc: notes ? encryptString(notes) : null,
        assignedUserId: assignedUserId || null,
        status: "PENDING",
        createdByUserId: user.sub,
      },
    });

    await this.client.enquiryActivity.create({
      data: {
        enquiryId: enquiry.id,
        type: "FOLLOWUP_CREATED",
        message: "Follow-up created",
        actorUserId: user.sub,
        meta: {
          followupId: created.id,
          scheduledAt: created.scheduledAt,
          channel: created.channel,
          assignedUserId: created.assignedUserId,
          title: created.title,
          noteEnc: notes ? encryptString(notes) : undefined,
          actorName: user.name || user.email || user.sub,
        },
      },
    });

    await this.refreshNextFollowUpAt(enquiry.id, tenantId);
    return this.serializeFollowUp(created);
  }

  async updateFollowUp(
    req: Request,
    user: KeycloakUser,
    enquiryId: string,
    followupId: string,
    input: FollowUpUpdateInput
  ) {
    const { tenantId, enquiry } = await this.findScopedEnquiry(req, enquiryId);
    const existing = await this.client.enquiryFollowUp.findFirst({
      where: {
        id: followupId,
        enquiryId: enquiry.id,
        tenantId,
      },
    });

    if (!existing) {
      throw new NotFoundException("Follow-up not found");
    }

    const data: Record<string, any> = {};
    let isRescheduled = false;

    if (input.scheduledAt !== undefined) {
      const scheduledAt = this.parseDate(input.scheduledAt);
      if (!scheduledAt) {
        throw new BadRequestException("scheduledAt is required");
      }
      data.scheduledAt = scheduledAt;
      isRescheduled = scheduledAt.getTime() !== new Date(existing.scheduledAt).getTime();
    }

    if (input.channel !== undefined) {
      data.channel = this.normalizeFollowUpChannel(input.channel);
    }

    if (input.title !== undefined) {
      data.title = this.trimOptional(input.title) || null;
    }

    if (input.notes !== undefined) {
      const notes = this.trimOptional(input.notes);
      data.notesEnc = notes ? encryptString(notes) : null;
    }

    if (input.assignedUserId !== undefined) {
      const assignedUserId = this.trimOptional(input.assignedUserId);
      if (assignedUserId) {
        await this.ensureValidAssignees(tenantId, [assignedUserId]);
      }
      data.assignedUserId = assignedUserId || null;
    }

    if (Object.keys(data).length === 0) {
      throw new BadRequestException("No follow-up fields provided for update");
    }

    const updated = await this.client.enquiryFollowUp.update({
      where: {
        id: existing.id,
      },
      data,
    });

    await this.client.enquiryActivity.create({
      data: {
        enquiryId: enquiry.id,
        type: "FOLLOWUP_RESCHEDULED",
        message: isRescheduled ? "Follow-up rescheduled" : "Follow-up updated",
        actorUserId: user.sub,
        meta: {
          followupId: updated.id,
          previousScheduledAt: existing.scheduledAt,
          scheduledAt: updated.scheduledAt,
          channel: updated.channel,
          assignedUserId: updated.assignedUserId,
          title: updated.title,
        },
      },
    });

    await this.refreshNextFollowUpAt(enquiry.id, tenantId);
    return this.serializeFollowUp(updated);
  }

  async completeFollowUp(req: Request, user: KeycloakUser, enquiryId: string, followupId: string) {
    const { tenantId, enquiry } = await this.findScopedEnquiry(req, enquiryId);
    const existing = await this.client.enquiryFollowUp.findFirst({
      where: {
        id: followupId,
        enquiryId: enquiry.id,
        tenantId,
      },
    });

    if (!existing) {
      throw new NotFoundException("Follow-up not found");
    }

    const updated = await this.client.enquiryFollowUp.update({
      where: {
        id: existing.id,
      },
      data: {
        status: "DONE",
        doneAt: new Date(),
      },
    });

    await this.client.enquiryActivity.create({
      data: {
        enquiryId: enquiry.id,
        type: "FOLLOWUP_DONE",
        message: "Follow-up completed",
        actorUserId: user.sub,
        meta: {
          followupId: updated.id,
          scheduledAt: updated.scheduledAt,
          doneAt: updated.doneAt,
        },
      },
    });

    await this.refreshNextFollowUpAt(enquiry.id, tenantId);
    return this.serializeFollowUp(updated);
  }

  async cancelFollowUp(req: Request, user: KeycloakUser, enquiryId: string, followupId: string) {
    const { tenantId, enquiry } = await this.findScopedEnquiry(req, enquiryId);
    const existing = await this.client.enquiryFollowUp.findFirst({
      where: {
        id: followupId,
        enquiryId: enquiry.id,
        tenantId,
      },
    });

    if (!existing) {
      throw new NotFoundException("Follow-up not found");
    }

    const updated = await this.client.enquiryFollowUp.update({
      where: {
        id: existing.id,
      },
      data: {
        status: "CANCELLED",
        doneAt: null,
      },
    });

    await this.client.enquiryActivity.create({
      data: {
        enquiryId: enquiry.id,
        type: "FOLLOWUP_CANCELLED",
        message: "Follow-up cancelled",
        actorUserId: user.sub,
        meta: {
          followupId: updated.id,
          scheduledAt: updated.scheduledAt,
        },
      },
    });

    await this.refreshNextFollowUpAt(enquiry.id, tenantId);
    return this.serializeFollowUp(updated);
  }

  async deleteFollowUp(req: Request, user: KeycloakUser, enquiryId: string, followupId: string) {
    const { tenantId, enquiry } = await this.findScopedEnquiry(req, enquiryId);
    const existing = await this.client.enquiryFollowUp.findFirst({
      where: {
        id: followupId,
        enquiryId: enquiry.id,
        tenantId,
      },
    });

    if (!existing) {
      throw new NotFoundException("Follow-up not found");
    }

    const updated = await this.client.enquiryFollowUp.update({
      where: {
        id: existing.id,
      },
      data: {
        status: "CANCELLED",
        doneAt: null,
      },
    });

    await this.client.enquiryActivity.create({
      data: {
        enquiryId: enquiry.id,
        type: "FOLLOWUP_CANCELLED",
        message: "Follow-up deleted",
        actorUserId: user.sub,
        meta: {
          followupId: updated.id,
          deleted: true,
        },
      },
    });

    await this.refreshNextFollowUpAt(enquiry.id, tenantId);
    return {
      success: true,
      item: this.serializeFollowUp(updated),
    };
  }

  async updateEnquiryAssignees(
    req: Request,
    user: KeycloakUser,
    enquiryId: string,
    input: EnquiryAssigneesUpdateInput
  ) {
    const { tenantId, enquiry } = await this.findScopedEnquiry(req, enquiryId);
    const assignedUserIds = Array.from(new Set((input.assignedUserIds || []).map((id) => id.trim()).filter(Boolean)));
    await this.ensureValidAssignees(tenantId, assignedUserIds);

    const existingAssignees = await this.client.enquiryAssignee.findMany({
      where: {
        enquiryId: enquiry.id,
      },
      select: {
        id: true,
        userId: true,
        isActive: true,
      },
    });

    const currentlyActive = new Set<string>(
      existingAssignees.filter((assignee: any) => assignee.isActive).map((assignee: any) => assignee.userId)
    );
    const nextAssigned = new Set<string>(assignedUserIds);

    const added = assignedUserIds.filter((userId) => !currentlyActive.has(userId));
    const removed = Array.from(currentlyActive).filter((userId) => !nextAssigned.has(userId));

    await this.client.$transaction(async (tx: any) => {
      for (const userId of assignedUserIds) {
        await tx.enquiryAssignee.upsert({
          where: {
            enquiryId_userId: {
              enquiryId: enquiry.id,
              userId,
            },
          },
          create: {
            enquiryId: enquiry.id,
            userId,
            assignedByUserId: user.sub,
            isActive: true,
          },
          update: {
            isActive: true,
            assignedByUserId: user.sub,
          },
        });
      }

      if (removed.length) {
        await tx.enquiryAssignee.updateMany({
          where: {
            enquiryId: enquiry.id,
            userId: { in: removed },
            isActive: true,
          },
          data: {
            isActive: false,
          },
        });
      }

      await tx.enquiry.update({
        where: { id: enquiry.id },
        data: {
          assignedCount: assignedUserIds.length,
        },
      });

      await tx.enquiryActivity.create({
        data: {
          enquiryId: enquiry.id,
          type: "ASSIGNEES_UPDATED",
          message: "Assignees updated",
          actorUserId: user.sub,
          meta: {
            added,
            removed,
            assignedUserIds,
          },
        },
      });
    });

    return this.getEnquiryById(req, enquiry.id);
  }

  async addEnquiryNote(req: Request, user: KeycloakUser, enquiryId: string, input: EnquiryNoteCreateInput) {
    const { enquiry } = await this.findScopedEnquiry(req, enquiryId);
    const note = (input.note || "").trim();
    if (!note) {
      throw new BadRequestException("note is required");
    }
    const activity = await this.client.enquiryActivity.create({
      data: {
        enquiryId: enquiry.id,
        type: "NOTE_ADDED",
        message: "Note added",
        actorUserId: user.sub,
        meta: {
          noteEnc: encryptString(note),
        },
      },
      select: {
        id: true,
        type: true,
        message: true,
        meta: true,
        actorUserId: true,
        createdAt: true,
      },
    });

    return this.toActivityItem(activity);
  }

  async updateEnquiryPriority(
    req: Request,
    user: KeycloakUser,
    enquiryId: string,
    input: EnquiryPriorityUpdateInput
  ) {
    const { enquiry } = await this.findScopedEnquiry(req, enquiryId);
    const nextPriority = (input.priority || "").trim();
    if (!nextPriority) {
      throw new BadRequestException("priority is required");
    }
    const updated = await this.client.enquiry.update({
      where: { id: enquiry.id },
      data: {
        priority: nextPriority,
      },
      select: {
        id: true,
      },
    });

    await this.client.enquiryActivity.create({
      data: {
        enquiryId: updated.id,
        type: "PRIORITY_CHANGED",
        message: `Priority changed to ${nextPriority}`,
        actorUserId: user.sub,
        meta: {
          from: enquiry.priority,
          to: nextPriority,
        },
      },
    });

    return this.getEnquiryById(req, updated.id);
  }

  async updateEnquiryTravel(req: Request, user: KeycloakUser, enquiryId: string, input: UpdateEnquiryTravelInput) {
    const { enquiry } = await this.findScopedEnquiry(req, enquiryId);

    const data: Record<string, any> = {};
    if (input.travelType !== undefined) {
      data.travelType = this.trimOptional(input.travelType) || null;
    }
    if (input.tripType !== undefined) {
      data.tripType = this.trimOptional(input.tripType) || null;
    }
    if (input.destination !== undefined) {
      data.destination = this.trimOptional(input.destination) || null;
    }
    if (input.travelDateStart !== undefined) {
      data.travelDateStart = this.parseDate(input.travelDateStart) || null;
    }
    if (input.travelDateEnd !== undefined) {
      data.travelDateEnd = this.parseDate(input.travelDateEnd) || null;
    }
    if (input.flexibleDates !== undefined) {
      data.flexibleDates = Boolean(input.flexibleDates);
    }
    if (input.nights !== undefined) {
      data.nights = Number.isFinite(input.nights) ? Math.max(0, Math.trunc(input.nights)) : null;
    }
    if (input.days !== undefined) {
      data.days = Number.isFinite(input.days) ? Math.max(0, Math.trunc(input.days)) : null;
    }
    if (input.adultCount !== undefined) {
      data.adultCount = Number.isFinite(input.adultCount) ? Math.max(0, Math.trunc(input.adultCount)) : 0;
    }
    if (input.childCount !== undefined) {
      data.childCount = Number.isFinite(input.childCount) ? Math.max(0, Math.trunc(input.childCount)) : 0;
    }
    if (input.infantCount !== undefined) {
      data.infantCount = Number.isFinite(input.infantCount) ? Math.max(0, Math.trunc(input.infantCount)) : 0;
    }
    if (input.budget !== undefined) {
      data.budget = Number.isFinite(input.budget) ? Number(input.budget) : null;
    }
    if (input.budgetCurrency !== undefined) {
      data.budgetCurrency = this.normalizeCurrency(input.budgetCurrency) || null;
    }

    if (Object.keys(data).length === 0) {
      throw new BadRequestException("No travel fields provided for update");
    }

    await this.client.enquiry.update({
      where: { id: enquiry.id },
      data,
      select: { id: true },
    });

    await this.client.enquiryActivity.create({
      data: {
        enquiryId: enquiry.id,
        type: "TRAVEL_UPDATED",
        message: "Travel information updated",
        actorUserId: user.sub,
        meta: {
          updatedFields: Object.keys(data),
        },
      },
    });

    return this.getEnquiryById(req, enquiry.id);
  }

  async listProposals(req: Request, enquiryId: string) {
    const { tenantId, branchId, enquiry } = await this.findScopedEnquiry(req, enquiryId);
    const proposals = await this.client.enquiryProposal.findMany({
      where: {
        tenantId,
        enquiryId: enquiry.id,
        ...(branchId ? { branchId } : {}),
      },
      orderBy: [{ createdAt: "desc" }],
    });

    return {
      items: proposals.map((proposal: any) => this.serializeProposalSummary(proposal)),
    };
  }

  async getProposalById(req: Request, enquiryId: string, proposalId: string) {
    const { proposal } = await this.findScopedProposal(req, enquiryId, proposalId);
    return this.serializeProposalDetail(proposal);
  }

  async createProposal(req: Request, user: KeycloakUser, enquiryId: string, input: ProposalCreateInput) {
    const { tenantId, branchId, enquiry } = await this.findScopedEnquiry(req, enquiryId);

    const title = this.trimOptional(input.title) || `Quotation ${new Date().toISOString().slice(0, 10)}`;
    const currency = this.normalizeCurrency(input.currency);
    const notes = this.trimOptional(input.notes);
    const normalizedItems = this.normalizeProposalItems(input.items || []);
    const totalAmount = this.computeProposalTotals(normalizedItems);

    const created = await this.client.$transaction(async (tx: any) => {
      const proposal = await tx.enquiryProposal.create({
        data: {
          tenantId,
          enquiryId: enquiry.id,
          branchId: branchId || enquiry.branchId || null,
          title,
          status: "DRAFT",
          currency: currency || null,
          totalAmount,
          notesEnc: notes ? encryptString(notes) : null,
          createdByUserId: user.sub,
        },
      });

      if (normalizedItems.length) {
        await tx.enquiryProposalItem.createMany({
          data: normalizedItems.map((item) => ({
            ...item,
            proposalId: proposal.id,
          })),
        });
      }

      await tx.enquiryActivity.create({
        data: {
          enquiryId: enquiry.id,
          type: "PROPOSAL_CREATED",
          message: "Proposal created",
          actorUserId: user.sub,
          meta: {
            proposalId: proposal.id,
            title: proposal.title,
            itemCount: normalizedItems.length,
            totalAmount,
          },
        },
      });

      return tx.enquiryProposal.findUnique({
        where: { id: proposal.id },
        include: {
          items: {
            orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
          },
        },
      });
    });

    if (!created) {
      throw new InternalServerErrorException("Failed to create proposal");
    }

    return this.serializeProposalDetail(created);
  }

  async updateProposal(
    req: Request,
    user: KeycloakUser,
    enquiryId: string,
    proposalId: string,
    input: ProposalUpdateInput
  ) {
    const { enquiry, proposal } = await this.findScopedProposal(req, enquiryId, proposalId);

    const data: Record<string, any> = {};
    let statusChanged = false;
    let nextStatus = proposal.status;

    if (input.title !== undefined) {
      const title = this.trimOptional(input.title);
      if (!title) {
        throw new BadRequestException("title cannot be empty");
      }
      data.title = title;
    }

    if (input.currency !== undefined) {
      data.currency = this.normalizeCurrency(input.currency) || null;
    }

    if (input.notes !== undefined) {
      const notes = this.trimOptional(input.notes);
      data.notesEnc = notes ? encryptString(notes) : null;
    }

    if (input.status !== undefined) {
      const normalizedStatus = this.normalizeProposalStatus(input.status);
      if (!normalizedStatus) {
        throw new BadRequestException("status is required");
      }

      this.ensureProposalTransition(proposal.status, normalizedStatus);
      nextStatus = normalizedStatus;
      data.status = normalizedStatus;
      statusChanged = normalizedStatus !== proposal.status;

      if (statusChanged && normalizedStatus === "SENT") {
        data.sentAt = new Date();
        data.sentByUserId = user.sub;
      }
      if (statusChanged && normalizedStatus === "ACCEPTED") {
        data.acceptedAt = new Date();
      }
      if (statusChanged && normalizedStatus === "DECLINED") {
        data.declinedAt = new Date();
      }
    }

    if (Object.keys(data).length === 0) {
      throw new BadRequestException("No proposal fields provided for update");
    }

    const updated = await this.client.$transaction(async (tx: any) => {
      const nextProposal = await tx.enquiryProposal.update({
        where: { id: proposal.id },
        data,
        include: {
          items: {
            orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
          },
        },
      });

      await tx.enquiryActivity.create({
        data: {
          enquiryId: enquiry.id,
          type: statusChanged ? "PROPOSAL_STATUS_CHANGED" : "PROPOSAL_UPDATED",
          message: statusChanged ? `Proposal status changed to ${nextStatus}` : "Proposal updated",
          actorUserId: user.sub,
          meta: statusChanged
            ? {
                proposalId: proposal.id,
                fromStatus: proposal.status,
                toStatus: nextStatus,
              }
            : {
                proposalId: proposal.id,
              },
        },
      });

      return nextProposal;
    });

    return this.serializeProposalDetail(updated);
  }

  async replaceProposalItems(
    req: Request,
    user: KeycloakUser,
    enquiryId: string,
    proposalId: string,
    input: ProposalItemsReplaceInput
  ) {
    const { enquiry, proposal } = await this.findScopedProposal(req, enquiryId, proposalId);
    const normalizedItems = this.normalizeProposalItems(input.items || []);
    const totalAmount = this.computeProposalTotals(normalizedItems);

    const updated = await this.client.$transaction(async (tx: any) => {
      await tx.enquiryProposalItem.deleteMany({
        where: {
          proposalId: proposal.id,
        },
      });

      if (normalizedItems.length) {
        await tx.enquiryProposalItem.createMany({
          data: normalizedItems.map((item) => ({
            ...item,
            proposalId: proposal.id,
          })),
        });
      }

      const nextProposal = await tx.enquiryProposal.update({
        where: { id: proposal.id },
        data: {
          totalAmount,
        },
        include: {
          items: {
            orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
          },
        },
      });

      await tx.enquiryActivity.create({
        data: {
          enquiryId: enquiry.id,
          type: "PROPOSAL_UPDATED",
          message: "Proposal items updated",
          actorUserId: user.sub,
          meta: {
            proposalId: proposal.id,
            itemCount: normalizedItems.length,
            totalAmount,
          },
        },
      });

      return nextProposal;
    });

    return this.serializeProposalDetail(updated);
  }

  async sendProposal(
    req: Request,
    user: KeycloakUser,
    enquiryId: string,
    proposalId: string,
    input: ProposalSendInput
  ) {
    const { tenantId, enquiry, proposal } = await this.findScopedProposal(req, enquiryId, proposalId);
    this.ensureProposalTransition(proposal.status, "SENT");

    const token = randomBytes(32).toString("hex");
    const tokenHash = this.hashToken(token);
    const expiresInDays =
      input.expiresInDays !== undefined && Number.isFinite(Number(input.expiresInDays))
        ? Math.max(1, Number(input.expiresInDays))
        : undefined;
    const expiresAt = expiresInDays ? new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000) : null;

    const sentProposal = await this.client.$transaction(async (tx: any) => {
      const shareToken = await tx.enquiryProposalShareToken.upsert({
        where: { proposalId: proposal.id },
        create: {
          tenantId,
          proposalId: proposal.id,
          tokenHash,
          expiresAt,
        },
        update: {
          tokenHash,
          expiresAt,
          revokedAt: null,
        },
      });

      const nextProposal = await tx.enquiryProposal.update({
        where: { id: proposal.id },
        data: {
          status: "SENT",
          sentAt: new Date(),
          sentByUserId: user.sub,
          shareTokenId: shareToken.id,
        },
      });

      await tx.enquiryActivity.create({
        data: {
          enquiryId: enquiry.id,
          type: "PROPOSAL_SENT",
          message: "Proposal sent",
          actorUserId: user.sub,
          meta: {
            proposalId: proposal.id,
            status: "SENT",
            expiresAt,
          },
        },
      });

      return nextProposal;
    });

    const shareUrl = this.buildProposalShareUrl(proposal.id, token);

    return {
      proposalId: sentProposal.id,
      status: sentProposal.status,
      sentAt: sentProposal.sentAt,
      shareUrl,
      token: shareUrl ? undefined : token,
      tokenPreview: `${token.slice(0, 6)}...${token.slice(-4)}`,
      expiresAt,
    };
  }

  async deleteProposal(req: Request, user: KeycloakUser, enquiryId: string, proposalId: string) {
    const { enquiry, proposal } = await this.findScopedProposal(req, enquiryId, proposalId);

    const updated = await this.client.$transaction(async (tx: any) => {
      const nextProposal = await tx.enquiryProposal.update({
        where: { id: proposal.id },
        data: {
          status: "CANCELLED",
        },
      });

      await tx.enquiryActivity.create({
        data: {
          enquiryId: enquiry.id,
          type: "PROPOSAL_STATUS_CHANGED",
          message: "Proposal cancelled",
          actorUserId: user.sub,
          meta: {
            proposalId: proposal.id,
            fromStatus: proposal.status,
            toStatus: "CANCELLED",
            deleted: true,
          },
        },
      });

      return nextProposal;
    });

    return {
      success: true,
      item: this.serializeProposalSummary(updated),
    };
  }

  async listDocuments(req: Request, user: KeycloakUser, enquiryId: string) {
    const { tenantId, branchId, enquiry } = await this.findScopedEnquiry(req, enquiryId);
    await this.assertAnyPermission(user, tenantId, ["enquiry.documents.view", "enquiry.view"]);

    const documents = await this.client.enquiryDocument.findMany({
      where: {
        tenantId,
        enquiryId: enquiry.id,
        ...(branchId ? { branchId } : {}),
      },
      orderBy: [{ createdAt: "desc" }],
    });

    return {
      items: documents.map((document: any) => this.serializeDocument(document)),
    };
  }

  async presignDocumentUpload(req: Request, user: KeycloakUser, enquiryId: string, input: DocumentPresignInput) {
    const { tenantId, enquiry } = await this.findScopedEnquiry(req, enquiryId);
    await this.assertPermission(user, tenantId, "enquiry.documents.upload");

    const fileName = this.trimOptional(input.fileName);
    if (!fileName) {
      throw new BadRequestException("fileName is required");
    }

    const contentType = this.trimOptional(input.contentType);
    const category = this.normalizeDocumentCategory(input.category);
    const sizeBytes =
      input.sizeBytes !== undefined && Number.isFinite(Number(input.sizeBytes))
        ? Number(input.sizeBytes)
        : undefined;

    const presigned = await this.enquiryMinio.presignPutObject(tenantId, enquiry.id, fileName, contentType);

    return {
      objectKey: presigned.objectKey,
      uploadUrl: presigned.url,
      url: presigned.url,
      expiresIn: presigned.expiresIn,
      headers: presigned.headers,
      category,
      sizeBytes,
    };
  }

  async createDocument(req: Request, user: KeycloakUser, enquiryId: string, input: DocumentFinalizeInput) {
    const { tenantId, branchId, enquiry } = await this.findScopedEnquiry(req, enquiryId);
    await this.assertPermission(user, tenantId, "enquiry.documents.upload");

    const fileName = this.trimOptional(input.fileName);
    const objectKey = this.trimOptional(input.objectKey);
    if (!fileName || !objectKey) {
      throw new BadRequestException("fileName and objectKey are required");
    }

    const expectedPrefix = `tenant/${tenantId}/enquiry/${enquiry.id}/`;
    if (!objectKey.startsWith(expectedPrefix)) {
      throw new BadRequestException("Invalid object key for enquiry");
    }

    const sizeBytes = Number(input.sizeBytes);
    if (!Number.isFinite(sizeBytes) || sizeBytes < 0) {
      throw new BadRequestException("sizeBytes must be a valid non-negative number");
    }

    const category = this.normalizeDocumentCategory(input.category);
    const contentType = this.trimOptional(input.contentType);

    const created = await this.client.$transaction(async (tx: any) => {
      const document = await tx.enquiryDocument.create({
        data: {
          tenantId,
          enquiryId: enquiry.id,
          branchId: branchId || enquiry.branchId || null,
          category,
          fileName,
          contentType: contentType || null,
          sizeBytes: Math.round(sizeBytes),
          objectKey,
          uploadedByUserId: user.sub,
        },
      });

      await tx.enquiryActivity.create({
        data: {
          enquiryId: enquiry.id,
          type: "DOCUMENT_UPLOADED",
          message: "Document uploaded",
          actorUserId: user.sub,
          meta: {
            documentId: document.id,
            fileName: document.fileName,
            category: document.category,
            sizeBytes: document.sizeBytes,
          },
        },
      });

      return document;
    });

    return this.serializeDocument(created);
  }

  async getDocumentViewUrl(req: Request, user: KeycloakUser, enquiryId: string, documentId: string) {
    const { tenantId, document } = await this.findScopedDocument(req, enquiryId, documentId);
    await this.assertAnyPermission(user, tenantId, ["enquiry.documents.view", "enquiry.view"]);

    const presigned = await this.enquiryMinio.presignGetObject(document.objectKey);
    return {
      url: presigned.url,
      expiresIn: presigned.expiresIn,
    };
  }

  async deleteDocument(req: Request, user: KeycloakUser, enquiryId: string, documentId: string) {
    const { tenantId, enquiry, document } = await this.findScopedDocument(req, enquiryId, documentId);
    await this.assertPermission(user, tenantId, "enquiry.documents.delete");

    try {
      await this.enquiryMinio.deleteObject(document.objectKey);
    } catch (error: any) {
      const code = String(error?.code || "");
      if (code !== "NoSuchKey" && code !== "NotFound") {
        throw new InternalServerErrorException("Failed to delete document from storage");
      }
    }

    await this.client.$transaction([
      this.client.enquiryDocument.delete({
        where: { id: document.id },
      }),
      this.client.enquiryActivity.create({
        data: {
          enquiryId: enquiry.id,
          type: "DOCUMENT_DELETED",
          message: "Document deleted",
          actorUserId: user.sub,
          meta: {
            documentId: document.id,
            fileName: document.fileName,
            objectKey: document.objectKey,
          },
        },
      }),
    ]);

    return { success: true };
  }

  async getEnquiryStats(req: Request) {
    const { tenantId, branchId } = this.resolveTenantScope(req);
    const where: Record<string, any> = { tenantId };
    if (branchId) {
      where.branchId = branchId;
    }

    const [total, grouped] = await this.client.$transaction([
      this.client.enquiry.count({ where }),
      this.client.enquiry.groupBy({
        by: ["status"],
        where,
        _count: {
          _all: true,
        },
      }),
    ]);

    const breakdown = grouped.reduce((acc: Record<string, number>, row: any) => {
      acc[row.status] = row._count?._all || 0;
      return acc;
    }, {});

    return {
      total,
      breakdown,
    };
  }

  async listAssignableUsers(req: Request) {
    const { tenantId, branchId } = this.resolveTenantScope(req);
    const users = await this.prisma.user.findMany({
      where: {
        agencyId: tenantId,
        status: { not: "DISABLED" },
        ...(branchId ? { branchId } : {}),
      },
      select: {
        keycloakSub: true,
        email: true,
        name: true,
        firstName: true,
        lastName: true,
      },
      orderBy: {
        email: "asc",
      },
    });

    return {
      data: users.map((user) => {
        const fullName = `${user.firstName || ""} ${user.lastName || ""}`.trim();
        return {
          id: user.keycloakSub,
          email: user.email,
          name: fullName || user.name || undefined,
        };
      }),
    };
  }
}
