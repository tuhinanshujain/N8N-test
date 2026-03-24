import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query, Req, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import type { Request } from "express";
import { z } from "zod";
import { CurrentUser } from "../../../common/auth/keycloak/current-user.decorator";
import { KeycloakUser } from "../../../common/auth/keycloak/types";
import { ZodValidationPipe } from "../../../common/zod/zod-validation.pipe";
import { AdminGuard } from "../auth/guards/admin.guard";
import { PermissionsGuard } from "../settings/rbac/guards/permissions.guard";
import { Permissions } from "../settings/rbac/decorators/permissions.decorator";
import { CreateEnquiryInput, createEnquirySchema } from "./dto/create-enquiry.schema";
import {
  UpdateEnquiryStatusInput,
  UpdateEnquiryTravelInput,
  updateEnquiryStatusSchema,
  updateEnquiryTravelSchema,
} from "./dto/update-enquiry-status.schema";
import { EnquiriesService } from "./enquiries.service";

const followUpCreateSchema = z.object({
  scheduledAt: z.string().trim().min(1, "scheduledAt is required"),
  channel: z.string().trim().optional(),
  title: z.string().trim().optional(),
  notes: z.string().trim().optional(),
  assignedUserId: z.string().trim().optional(),
});

const followUpUpdateSchema = z.object({
  scheduledAt: z.string().trim().min(1).optional(),
  channel: z.string().trim().optional(),
  title: z.string().trim().optional(),
  notes: z.string().trim().optional(),
  assignedUserId: z.string().trim().nullable().optional(),
});

const enquiryAssigneesUpdateSchema = z.object({
  assignedUserIds: z.array(z.string().trim().min(1)).default([]),
});

const enquiryNoteCreateSchema = z.object({
  note: z.string().trim().min(1, "note is required"),
});

const enquiryPriorityUpdateSchema = z.object({
  priority: z.string().trim().min(1, "priority is required"),
});

const proposalItemSchema = z.object({
  sortOrder: z.coerce.number().int().min(0).optional(),
  type: z.string().trim().min(1, "type is required"),
  title: z.string().trim().min(1, "title is required"),
  description: z.string().trim().optional(),
  quantity: z.coerce.number().positive().optional(),
  unitPrice: z.coerce.number().min(0).optional(),
  taxPercent: z.coerce.number().min(0).optional(),
  meta: z.any().optional(),
});

const proposalCreateSchema = z.object({
  title: z.string().trim().optional(),
  currency: z.string().trim().optional(),
  notes: z.string().trim().optional(),
  items: z.array(proposalItemSchema).optional(),
});

const proposalUpdateSchema = z.object({
  title: z.string().trim().optional(),
  currency: z.string().trim().optional(),
  notes: z.string().trim().optional(),
  status: z.string().trim().optional(),
});

const proposalItemsReplaceSchema = z.object({
  items: z.array(proposalItemSchema).default([]),
});

const proposalSendSchema = z.object({
  expiresInDays: z.coerce.number().int().min(1).max(365).optional(),
});

const documentPresignSchema = z.object({
  fileName: z.string().trim().min(1, "fileName is required"),
  contentType: z.string().trim().optional(),
  sizeBytes: z.coerce.number().int().min(0).optional(),
  category: z.string().trim().optional(),
});

const documentFinalizeSchema = z.object({
  objectKey: z.string().trim().min(1, "objectKey is required"),
  fileName: z.string().trim().min(1, "fileName is required"),
  contentType: z.string().trim().optional(),
  sizeBytes: z.coerce.number().int().min(0),
  category: z.string().trim().optional(),
});

type FollowUpCreateInput = z.infer<typeof followUpCreateSchema>;
type FollowUpUpdateInput = z.infer<typeof followUpUpdateSchema>;
type EnquiryAssigneesUpdateInput = z.infer<typeof enquiryAssigneesUpdateSchema>;
type EnquiryNoteCreateInput = z.infer<typeof enquiryNoteCreateSchema>;
type EnquiryPriorityUpdateInput = z.infer<typeof enquiryPriorityUpdateSchema>;
type ProposalCreateInput = z.infer<typeof proposalCreateSchema>;
type ProposalUpdateInput = z.infer<typeof proposalUpdateSchema>;
type ProposalItemsReplaceInput = z.infer<typeof proposalItemsReplaceSchema>;
type ProposalSendInput = z.infer<typeof proposalSendSchema>;
type DocumentPresignInput = z.infer<typeof documentPresignSchema>;
type DocumentFinalizeInput = z.infer<typeof documentFinalizeSchema>;

@ApiTags("Admin Enquiries")
@ApiBearerAuth()
@Controller()
@UseGuards(AdminGuard, PermissionsGuard)
export class EnquiriesController {
  constructor(private readonly enquiriesService: EnquiriesService) {}

  @Get("api/enquiries/stats/summary")
  @Permissions("enquiry.view")
  getEnquiryStats(@Req() req: Request) {
    return this.enquiriesService.getEnquiryStats(req);
  }

  @Get("api/enquiries")
  @Permissions("enquiry.view")
  listEnquiries(
    @Req() req: Request,
    @Query("page") page?: string,
    @Query("limit") limit?: string,
    @Query("search") search?: string,
    @Query("status") status?: string,
    @Query("priority") priority?: string,
    @Query("assignedUserId") assignedUserId?: string
  ) {
    return this.enquiriesService.listEnquiries(req, {
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      search,
      status,
      priority,
      assignedUserId,
    });
  }

  @Get("api/enquiries/:id")
  @Permissions("enquiry.view")
  getEnquiryById(@Req() req: Request, @Param("id") enquiryId: string) {
    return this.enquiriesService.getEnquiryById(req, enquiryId);
  }

  @Post("api/enquiries")
  @Permissions("enquiry.create")
  createEnquiry(
    @Req() req: Request,
    @CurrentUser() user: KeycloakUser,
    @Body(new ZodValidationPipe(createEnquirySchema)) body: CreateEnquiryInput
  ) {
    return this.enquiriesService.createEnquiry(req, user, body);
  }

  @Patch("api/enquiries/:id/status")
  @Permissions("enquiry.status")
  updateEnquiryStatus(
    @Req() req: Request,
    @CurrentUser() user: KeycloakUser,
    @Param("id") enquiryId: string,
    @Body(new ZodValidationPipe(updateEnquiryStatusSchema)) body: UpdateEnquiryStatusInput
  ) {
    return this.enquiriesService.updateEnquiryStatus(req, user, enquiryId, body);
  }

  @Patch("api/enquiries/:id/travel")
  @Permissions("enquiry.edit")
  updateEnquiryTravel(
    @Req() req: Request,
    @CurrentUser() user: KeycloakUser,
    @Param("id") enquiryId: string,
    @Body(new ZodValidationPipe(updateEnquiryTravelSchema)) body: UpdateEnquiryTravelInput
  ) {
    return this.enquiriesService.updateEnquiryTravel(req, user, enquiryId, body);
  }

  @Get("api/enquiries/:id/activity")
  @Permissions("enquiry.view")
  getEnquiryActivity(@Req() req: Request, @Param("id") enquiryId: string) {
    return this.enquiriesService.getEnquiryActivity(req, enquiryId);
  }

  @Get("api/enquiries/:id/followups")
  @Permissions("enquiry.followups")
  listEnquiryFollowUps(
    @Req() req: Request,
    @Param("id") enquiryId: string,
    @Query("status") status?: string
  ) {
    return this.enquiriesService.listFollowUps(req, enquiryId, status);
  }

  @Post("api/enquiries/:id/followups")
  @Permissions("enquiry.followups")
  createEnquiryFollowUp(
    @Req() req: Request,
    @CurrentUser() user: KeycloakUser,
    @Param("id") enquiryId: string,
    @Body(new ZodValidationPipe(followUpCreateSchema)) body: FollowUpCreateInput
  ) {
    return this.enquiriesService.createFollowUp(req, user, enquiryId, body);
  }

  @Patch("api/enquiries/:id/followups/:followupId")
  @Permissions("enquiry.followups")
  updateEnquiryFollowUp(
    @Req() req: Request,
    @CurrentUser() user: KeycloakUser,
    @Param("id") enquiryId: string,
    @Param("followupId") followupId: string,
    @Body(new ZodValidationPipe(followUpUpdateSchema)) body: FollowUpUpdateInput
  ) {
    return this.enquiriesService.updateFollowUp(req, user, enquiryId, followupId, body);
  }

  @Patch("api/enquiries/:id/followups/:followupId/complete")
  @Permissions("enquiry.followups")
  completeEnquiryFollowUp(
    @Req() req: Request,
    @CurrentUser() user: KeycloakUser,
    @Param("id") enquiryId: string,
    @Param("followupId") followupId: string
  ) {
    return this.enquiriesService.completeFollowUp(req, user, enquiryId, followupId);
  }

  @Patch("api/enquiries/:id/followups/:followupId/cancel")
  @Permissions("enquiry.followups")
  cancelEnquiryFollowUp(
    @Req() req: Request,
    @CurrentUser() user: KeycloakUser,
    @Param("id") enquiryId: string,
    @Param("followupId") followupId: string
  ) {
    return this.enquiriesService.cancelFollowUp(req, user, enquiryId, followupId);
  }

  @Delete("api/enquiries/:id/followups/:followupId")
  @Permissions("enquiry.followups")
  deleteEnquiryFollowUp(
    @Req() req: Request,
    @CurrentUser() user: KeycloakUser,
    @Param("id") enquiryId: string,
    @Param("followupId") followupId: string
  ) {
    return this.enquiriesService.deleteFollowUp(req, user, enquiryId, followupId);
  }

  @Patch("api/enquiries/:id/assignees")
  @Permissions("enquiry.assign")
  updateEnquiryAssignees(
    @Req() req: Request,
    @CurrentUser() user: KeycloakUser,
    @Param("id") enquiryId: string,
    @Body(new ZodValidationPipe(enquiryAssigneesUpdateSchema)) body: EnquiryAssigneesUpdateInput
  ) {
    return this.enquiriesService.updateEnquiryAssignees(req, user, enquiryId, body);
  }

  @Post("api/enquiries/:id/notes")
  @Permissions("enquiry.edit")
  addEnquiryNote(
    @Req() req: Request,
    @CurrentUser() user: KeycloakUser,
    @Param("id") enquiryId: string,
    @Body(new ZodValidationPipe(enquiryNoteCreateSchema)) body: EnquiryNoteCreateInput
  ) {
    return this.enquiriesService.addEnquiryNote(req, user, enquiryId, body);
  }

  @Patch("api/enquiries/:id/priority")
  @Permissions("enquiry.edit")
  updateEnquiryPriority(
    @Req() req: Request,
    @CurrentUser() user: KeycloakUser,
    @Param("id") enquiryId: string,
    @Body(new ZodValidationPipe(enquiryPriorityUpdateSchema)) body: EnquiryPriorityUpdateInput
  ) {
    return this.enquiriesService.updateEnquiryPriority(req, user, enquiryId, body);
  }

  @Get("api/enquiries/:id/proposals")
  @Permissions("enquiry.view")
  listEnquiryProposals(@Req() req: Request, @Param("id") enquiryId: string) {
    return this.enquiriesService.listProposals(req, enquiryId);
  }

  @Get("api/enquiries/:id/proposals/:proposalId")
  @Permissions("enquiry.view")
  getEnquiryProposal(
    @Req() req: Request,
    @Param("id") enquiryId: string,
    @Param("proposalId") proposalId: string
  ) {
    return this.enquiriesService.getProposalById(req, enquiryId, proposalId);
  }

  @Post("api/enquiries/:id/proposals")
  @Permissions("enquiry.proposals.create")
  createEnquiryProposal(
    @Req() req: Request,
    @CurrentUser() user: KeycloakUser,
    @Param("id") enquiryId: string,
    @Body(new ZodValidationPipe(proposalCreateSchema)) body: ProposalCreateInput
  ) {
    return this.enquiriesService.createProposal(req, user, enquiryId, body);
  }

  @Patch("api/enquiries/:id/proposals/:proposalId")
  @Permissions("enquiry.proposals.edit")
  updateEnquiryProposal(
    @Req() req: Request,
    @CurrentUser() user: KeycloakUser,
    @Param("id") enquiryId: string,
    @Param("proposalId") proposalId: string,
    @Body(new ZodValidationPipe(proposalUpdateSchema)) body: ProposalUpdateInput
  ) {
    return this.enquiriesService.updateProposal(req, user, enquiryId, proposalId, body);
  }

  @Put("api/enquiries/:id/proposals/:proposalId/items")
  @Permissions("enquiry.proposals.edit")
  replaceEnquiryProposalItems(
    @Req() req: Request,
    @CurrentUser() user: KeycloakUser,
    @Param("id") enquiryId: string,
    @Param("proposalId") proposalId: string,
    @Body(new ZodValidationPipe(proposalItemsReplaceSchema)) body: ProposalItemsReplaceInput
  ) {
    return this.enquiriesService.replaceProposalItems(req, user, enquiryId, proposalId, body);
  }

  @Post("api/enquiries/:id/proposals/:proposalId/send")
  @Permissions("enquiry.proposals.send")
  sendEnquiryProposal(
    @Req() req: Request,
    @CurrentUser() user: KeycloakUser,
    @Param("id") enquiryId: string,
    @Param("proposalId") proposalId: string,
    @Body(new ZodValidationPipe(proposalSendSchema)) body: ProposalSendInput
  ) {
    return this.enquiriesService.sendProposal(req, user, enquiryId, proposalId, body);
  }

  @Delete("api/enquiries/:id/proposals/:proposalId")
  @Permissions("enquiry.proposals.delete")
  deleteEnquiryProposal(
    @Req() req: Request,
    @CurrentUser() user: KeycloakUser,
    @Param("id") enquiryId: string,
    @Param("proposalId") proposalId: string
  ) {
    return this.enquiriesService.deleteProposal(req, user, enquiryId, proposalId);
  }

  @Get("api/enquiries/:id/documents")
  listEnquiryDocuments(
    @Req() req: Request,
    @CurrentUser() user: KeycloakUser,
    @Param("id") enquiryId: string
  ) {
    return this.enquiriesService.listDocuments(req, user, enquiryId);
  }

  @Post("api/enquiries/:id/documents/presign")
  @Permissions("enquiry.documents.upload")
  presignEnquiryDocumentUpload(
    @Req() req: Request,
    @CurrentUser() user: KeycloakUser,
    @Param("id") enquiryId: string,
    @Body(new ZodValidationPipe(documentPresignSchema)) body: DocumentPresignInput
  ) {
    return this.enquiriesService.presignDocumentUpload(req, user, enquiryId, body);
  }

  @Post("api/enquiries/:id/documents")
  @Permissions("enquiry.documents.upload")
  finalizeEnquiryDocumentUpload(
    @Req() req: Request,
    @CurrentUser() user: KeycloakUser,
    @Param("id") enquiryId: string,
    @Body(new ZodValidationPipe(documentFinalizeSchema)) body: DocumentFinalizeInput
  ) {
    return this.enquiriesService.createDocument(req, user, enquiryId, body);
  }

  @Get("api/enquiries/:id/documents/:docId/view")
  getEnquiryDocumentViewUrl(
    @Req() req: Request,
    @CurrentUser() user: KeycloakUser,
    @Param("id") enquiryId: string,
    @Param("docId") documentId: string
  ) {
    return this.enquiriesService.getDocumentViewUrl(req, user, enquiryId, documentId);
  }

  @Delete("api/enquiries/:id/documents/:docId")
  @Permissions("enquiry.documents.delete")
  deleteEnquiryDocument(
    @Req() req: Request,
    @CurrentUser() user: KeycloakUser,
    @Param("id") enquiryId: string,
    @Param("docId") documentId: string
  ) {
    return this.enquiriesService.deleteDocument(req, user, enquiryId, documentId);
  }

  @Get("users")
  @Permissions("enquiry.view")
  listUsers(@Req() req: Request) {
    return this.enquiriesService.listAssignableUsers(req);
  }
}
