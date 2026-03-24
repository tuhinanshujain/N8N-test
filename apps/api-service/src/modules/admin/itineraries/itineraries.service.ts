import { BadRequestException, Injectable, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import type { Request } from 'express';
import * as Multer from 'multer';
import PdfKit from 'pdfkit';
import { ItineraryPrismaService } from '../../../common/prisma/itineraries-prisma.service';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { MinioService } from '../../../common/storage/minio.service';
import type { CreateItineraryInput } from './dto/create-itinerary.schema';
import type { UpdateItineraryInput } from './dto/update-itinerary.schema';
import puppeteer from 'puppeteer';
import { buildItineraryPdfHtml } from './itineraries-pdf.template';

type ListItinerariesParams = {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
};

type TenantScope = {
  tenantId: string;
  branchId?: string;
};

@Injectable()
export class ItinerariesService {
  constructor(
    private readonly itineraryPrisma: ItineraryPrismaService,
    private readonly prismaService: PrismaService,
    private readonly minioService: MinioService
  ) {}

  private get client(): any {
    return this.itineraryPrisma as any;
  }

  private resolveTenantScope(req: Request): TenantScope {
    const tenantHeader = req.headers['x-tenant-id'];
    const rawTenantId = Array.isArray(tenantHeader) ? tenantHeader[0] : tenantHeader;
    let tenantId = typeof rawTenantId === 'string' ? rawTenantId.trim() : '';

    if (!tenantId && req.user) {
      tenantId = (req.user as any).tenantId || (req.user as any).agencyId || '';
    }

    if (!tenantId && req.tenantId) {
      tenantId = req.tenantId;
    }

    if (!tenantId) {
      throw new BadRequestException('x-tenant-id header (or user.tenantId) is required');
    }

    if (req.tenantId && req.tenantId !== tenantId) {
      throw new BadRequestException('Tenant mismatch');
    }

    const branchHeader = req.headers['x-branch-id'];
    const rawBranchId = Array.isArray(branchHeader) ? branchHeader[0] : branchHeader;
    const branchId = typeof rawBranchId === 'string' ? rawBranchId.trim() : '';

    return {
      tenantId,
      branchId: branchId || undefined,
    };
  }

  private toListItem(itinerary: any) {
    const summary = Array.isArray(itinerary.summary) && itinerary.summary.length > 0
      ? itinerary.summary[0]
      : null;

    return {
      id: itinerary.id,
      title: itinerary.title,
      destination: itinerary.destination,
      destinations: itinerary.destination ? [itinerary.destination] : [],
      startDate: itinerary.startDate,
      endDate: itinerary.endDate,
      numberOfPax: itinerary.numberOfPax,
      customerName: itinerary.customerName,
      customerEmail: itinerary.customerEmail,
      customerPhone: itinerary.customerPhone,
      status: itinerary.status,
      totalCost: itinerary.totalCost,
      currency: itinerary.currency,
      createdBy: itinerary.createdBy,
      createdAt: itinerary.createdAt,
      updatedAt: itinerary.updatedAt,
      summary: summary ? {
        destinationNotes: summary.destinationOverview,
        sightseeing: summary.sightseeingList,
        flights: summary.flightDetails,
        hotelOptions: summary.hotelOptions,
        transfers: summary.transferOptions,
        inclusions: summary.inclusions,
        exclusions: summary.exclusions,
        otherNotes: summary.notes,
        baseCost: summary.baseCost,
        taxes: summary.taxes,
        serviceFees: summary.serviceFees,
        markup: summary.markup,
        costCurrency: summary.currency,
      } : undefined,
      dayCount: Array.isArray(itinerary.ItineraryDay) ? itinerary.ItineraryDay.length : 0,
      days: itinerary.ItineraryDay?.map((day: any) => ({
        id: day.id,
        itineraryId: day.itineraryId,
        dayNumber: day.dayNumber,
        date: day.date,
        title: day.title,
        description: day.description,
        activities: day.activities,
        createdAt: day.createdAt,
        updatedAt: day.updatedAt,
      })),
    };
  }

  async listItineraries(req: Request, params: ListItinerariesParams) {
    const { tenantId } = this.resolveTenantScope(req);
    const page = Math.max(1, Number(params.page ?? 1));
    const limit = Math.max(1, Math.min(100, Number(params.limit ?? 20)));

    const where: any = {
      agencyId: tenantId,
    };

    if (params.status) {
      where.status = params.status;
    }

    const search = params.search?.trim();
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { destination: { contains: search, mode: 'insensitive' } },
        { customerName: { contains: search, mode: 'insensitive' } },
        { customerEmail: { contains: search, mode: 'insensitive' } },
      ];
    }

    try {
      const [total, itineraries] = await this.client.$transaction([
        this.client.itinerary.count({ where }),
        this.client.itinerary.findMany({
          where,
          orderBy: { id: 'asc' },
          skip: (page - 1) * limit,
          take: limit,
          include: {
            ItineraryDay: {
              orderBy: { dayNumber: 'asc' },
            },
            summary: {
              orderBy: { createdAt: 'desc' },
              take: 1,
            },
          },
        }),
      ]);

      return {
        items: itineraries.map((itinerary: any) => this.toListItem(itinerary)),
        total,
        meta: {
          page,
          limit,
          totalPages: Math.max(1, Math.ceil(total / limit)),
        },
      };
    } catch (error: any) {
      if (error?.code === 'P2021') {
        // If itinerary table is missing (e.g. migration not applied), surfacing empty list is safer than 500
        return {
          items: [],
          total: 0,
          meta: { page, limit, totalPages: 1 },
        };
      }
      throw error;
    }
  }

  async getItineraryById(req: Request, itineraryId: string) {
    const { tenantId } = this.resolveTenantScope(req);
    try {
      const itinerary = await this.client.itinerary.findFirst({
        where: {
          id: itineraryId,
          agencyId: tenantId,
        },
        include: {
          ItineraryDay: {
            orderBy: { dayNumber: 'asc' },
          },
          summary: {
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
        },
      });

      if (!itinerary) {
        throw new NotFoundException('Itinerary not found');
      }

      return this.toListItem(itinerary);
    } catch (error: any) {
      if (error?.code === 'P2021') {
        throw new NotFoundException('Itinerary service not ready (db schema missing)');
      }
      throw error;
    }
  }

  /**
   * Creates a printable HTML template to generate PDF from itinerary data.
   *
   * @param itinerary The itinerary object as returned by getItineraryById / list mapping
   * @returns HTML string for browser rendering in Puppeteer
   */
  private buildItineraryPdfHtml(itinerary: any) {
    const summary = itinerary.summary || {};
    const days = Array.isArray(itinerary.days) ? itinerary.days : [];

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Itinerary ${itinerary.id}</title>
<style>
  :root {
    --tv-font-sans: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    --tv-color-bg: #ffffff;
    --tv-color-fg: #111827;
    --tv-color-muted: #6b7280;
    --tv-color-border: #e5e7eb;
    --tv-color-primary: #ff6b00;
    --tv-color-primary-hover: #ea580c;
  }

  body {
    font-family: var(--tv-font-sans);
    margin: 0;
    padding: 40px;
    color: var(--tv-color-fg);
    background: var(--tv-color-bg);
    line-height: 1.6;
  }

  .header {
    text-align: center;
    border-bottom: 2px solid var(--tv-color-primary);
    padding-bottom: 20px;
    margin-bottom: 30px;
  }

  h1 {
    font-size: 28px;
    margin: 0;
    color: var(--tv-color-primary);
    font-weight: 700;
  }

  .itinerary-info {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    margin-bottom: 30px;
    padding: 20px;
    background: #f8f9fa;
    border-radius: 12px;
    border: 1px solid var(--tv-color-border);
  }

  .info-item {
    margin-bottom: 10px;
  }

  .label {
    font-weight: 600;
    color: var(--tv-color-muted);
    font-size: 14px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .value {
    font-size: 16px;
    color: var(--tv-color-fg);
    margin-top: 4px;
  }

  h2 {
    font-size: 22px;
    margin-top: 40px;
    margin-bottom: 20px;
    color: var(--tv-color-primary);
    border-bottom: 1px solid var(--tv-color-border);
    padding-bottom: 10px;
  }

  .summary-section {
    margin-bottom: 30px;
  }

  .summary-item {
    margin-bottom: 15px;
    padding: 15px;
    background: #f8f9fa;
    border-radius: 8px;
    border-left: 4px solid var(--tv-color-primary);
  }

  .costs-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 20px;
  }

  .costs-table th,
  .costs-table td {
    border: 1px solid var(--tv-color-border);
    padding: 12px;
    text-align: left;
  }

  .costs-table th {
    background: var(--tv-color-primary);
    color: white;
    font-weight: 600;
  }

  .days-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 20px;
  }

  .days-table th,
  .days-table td {
    border: 1px solid var(--tv-color-border);
    padding: 12px;
    text-align: left;
  }

  .days-table th {
    background: var(--tv-color-primary);
    color: white;
    font-weight: 600;
  }

  .days-table tr:nth-child(even) {
    background: #f8f9fa;
  }

  .no-data {
    text-align: center;
    color: var(--tv-color-muted);
    font-style: italic;
    padding: 20px;
  }
</style>
</head>
<body>
  <div class="header">
    <h1>Itinerary: ${itinerary.title || itinerary.id}</h1>
  </div>

  <div class="itinerary-info">
    <div class="info-item">
      <div class="label">Destination</div>
      <div class="value">${itinerary.destination || 'N/A'}</div>
    </div>
    <div class="info-item">
      <div class="label">Dates</div>
      <div class="value">${new Date(itinerary.startDate).toLocaleDateString()} - ${new Date(itinerary.endDate).toLocaleDateString()}</div>
    </div>
    <div class="info-item">
      <div class="label">Passengers</div>
      <div class="value">${itinerary.numberOfPax ?? 'N/A'}</div>
    </div>
    <div class="info-item">
      <div class="label">Customer</div>
      <div class="value">${itinerary.customerName || ''} ${itinerary.customerEmail ? `(${itinerary.customerEmail})` : ''}</div>
    </div>
  </div>

  <h2>Summary</h2>
  <div class="summary-section">
    ${summary.destinationNotes ? `<div class="summary-item"><strong>Destination Notes:</strong> ${summary.destinationNotes}</div>` : ''}
    ${summary.sightseeing ? `<div class="summary-item"><strong>Sightseeing:</strong> ${summary.sightseeing}</div>` : ''}
    ${summary.flightDetails ? `<div class="summary-item"><strong>Flights:</strong> ${summary.flightDetails}</div>` : ''}
    ${summary.hotelOptions ? `<div class="summary-item"><strong>Hotels:</strong> ${summary.hotelOptions}</div>` : ''}
    ${summary.transfers ? `<div class="summary-item"><strong>Transfers:</strong> ${summary.transfers}</div>` : ''}
    ${summary.inclusions ? `<div class="summary-item"><strong>Inclusions:</strong> ${summary.inclusions}</div>` : ''}
    ${summary.exclusions ? `<div class="summary-item"><strong>Exclusions:</strong> ${summary.exclusions}</div>` : ''}
    ${summary.otherNotes ? `<div class="summary-item"><strong>Other Notes:</strong> ${summary.otherNotes}</div>` : ''}
  </div>

  <h2>Costs</h2>
  <table class="costs-table">
    <tbody>
      <tr><th>Base Cost</th><td>${summary.baseCost ?? 0}</td></tr>
      <tr><th>Taxes</th><td>${summary.taxes ?? 0}</td></tr>
      <tr><th>Service Fees</th><td>${summary.serviceFees ?? 0}</td></tr>
      <tr><th>Markup</th><td>${summary.markup ?? 0}</td></tr>
      <tr><th>Currency</th><td>${summary.costCurrency || itinerary.currency || 'USD'}</td></tr>
    </tbody>
  </table>

  <h2>Day Plan</h2>
  ${days.length > 0 ? `<table class="days-table"><thead><tr><th>Day</th><th>Date</th><th>Title</th><th>Description</th></tr></thead><tbody>${days
      .map((day: any) => `<tr><td>${day.dayNumber}</td><td>${day.date ? new Date(day.date).toLocaleDateString() : 'N/A'}</td><td>${day.title || ''}</td><td>${day.description || ''}</td></tr>`)
      .join('')}</tbody></table>` : '<div class="no-data">No days available</div>'}

</body>
</html>`;

  }

  /**
   * Generates a PDF for the requested itinerary.
   *
   * Pipeline:
   * 1) Load itinerary details (including latest summary and days).
   * 2) Render HTML via buildItineraryPdfHtml().
   * 3) Try Puppeteer headless Chrome/PDF generation first.
   * 4) If Puppeteer fails, fall back to PDFKit text-based rendering.
   * 5) Validate returned buffer starts with '%PDF', then return it.
   */
  async getItineraryPdf(req: Request, itineraryId: string) {
    const itinerary = await this.getItineraryById(req, itineraryId);
    if (!itinerary) {
      throw new NotFoundException('Itinerary not found');
    }

    const html = buildItineraryPdfHtml(itinerary);

    try {
      const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
      try {
        const page = await browser.newPage();
        await page.setContent(html, { waitUntil: 'networkidle0' });
        const pdfBuffer = await page.pdf({ format: 'A4', printBackground: true, margin: { top: '20px', bottom: '20px', left: '20px', right: '20px' } });

        const header = pdfBuffer.slice(0, 4).toString();
        if (header !== '%PDF') {
          console.error('[ItinerariesService] getItineraryPdf invalid PDF header', header, pdfBuffer.slice(0, 64).toString());
          throw new Error('Invalid PDF generated');
        }

        return pdfBuffer;
      } finally {
        await browser.close();
      }
    } catch (puppeteerError) {
      console.warn('[ItinerariesService] puppeteer failed, falling back to pdfkit', puppeteerError);
      try {
        return await this.generatePdfWithPdfKit(itinerary);
      } catch (pdfkitError) {
        console.error('[ItinerariesService] pdfkit fallback failed', pdfkitError);
        throw new InternalServerErrorException('PDF generation failed', pdfkitError as Error);
      }
    }
  }

  /**
   * Fallback PDF generation path using PDFKit and plain text elements.
   * This exists for environments where Puppeteer cannot launch correctly.
   * Listener-based stream (data/end) ensures the complete buffer is collected.
   */
  // private async generatePdfWithPdfKit(itinerary: any): Promise<Buffer> {
  //   return new Promise((resolve, reject) => {
  //     const pdfDoc = new PdfKit({ size: 'A4', margin: 20 });
  //     const chunks: Buffer[] = [];

  //     pdfDoc.on('data', (chunk) => chunks.push(chunk));
  //     pdfDoc.on('end', () => {
  //       try {
  //         const pdfBuffer = Buffer.concat(chunks);
  //         const header = pdfBuffer.slice(0, 4).toString('utf8');
  //         if (header !== '%PDF') {
  //           reject(new Error(`Invalid PDF generated by pdfkit, header=${header}`));
  //           return;
  //         }
  //         resolve(pdfBuffer);
  //       } catch (error) {
  //         reject(error);
  //       }
  //     });
  //     pdfDoc.on('error', (error) => reject(error));

  //     try {
  //       pdfDoc.font('Times-Roman').fontSize(24).text(`Itinerary: ${itinerary.title || itinerary.id}`, { underline: true });
  //       pdfDoc.moveDown();
  //       pdfDoc.fontSize(12).text(`Destination: ${itinerary.destination || 'N/A'}`);
  //       pdfDoc.text(`Dates: ${itinerary.startDate ? new Date(itinerary.startDate).toLocaleDateString() : 'N/A'} - ${itinerary.endDate ? new Date(itinerary.endDate).toLocaleDateString() : 'N/A'}`);
  //       pdfDoc.text(`Pax: ${itinerary.numberOfPax ?? 'N/A'}`);
  //       pdfDoc.text(`Customer: ${itinerary.customerName || ''} (${itinerary.customerEmail || ''})`);
  //       pdfDoc.moveDown();

  //       const summary = itinerary.summary || {};
  //       pdfDoc.fontSize(18).text('Summary', { underline: true });
  //       pdfDoc.fontSize(12).text(summary.destinationNotes || '');
  //       pdfDoc.text(summary.sightseeing || '');
  //       pdfDoc.text(summary.flightDetails || '');
  //       pdfDoc.text(summary.hotelOptions || '');
  //       pdfDoc.text(summary.transfers || '');
  //       pdfDoc.text(summary.inclusions || '');
  //       pdfDoc.text(summary.exclusions || '');
  //       pdfDoc.text(summary.otherNotes || '');
  //       pdfDoc.moveDown();

  //       pdfDoc.text(`Base Cost: ${summary.baseCost ?? 0}`);
  //       pdfDoc.text(`Taxes: ${summary.taxes ?? 0}`);
  //       pdfDoc.text(`Service Fees: ${summary.serviceFees ?? 0}`);
  //       pdfDoc.text(`Markup: ${summary.markup ?? 0}`);
  //       pdfDoc.text(`Currency: ${summary.costCurrency || itinerary.currency || 'USD'}`);
  //       pdfDoc.moveDown();

  //       const days = Array.isArray(itinerary.days) ? itinerary.days : [];
  //       pdfDoc.fontSize(18).text('Day Plan', { underline: true });
  //       for (const day of days) {
  //         pdfDoc.fontSize(12).text(`Day ${day.dayNumber}: ${day.title || 'Untitled'}`);
  //         pdfDoc.text(`Date: ${day.date ? new Date(day.date).toLocaleDateString() : 'N/A'}`);
  //         if (day.description) pdfDoc.text(`Description: ${day.description}`);
  //         pdfDoc.moveDown(0.5);
  //       }

  //       pdfDoc.end();
  //     } catch (renderError) {
  //       reject(renderError);
  //     }
  //   });
  // }

  async getItineraryStats(req: Request) {
    const { tenantId } = this.resolveTenantScope(req);

    try {
      const result = await this.client.itinerary.groupBy({
        by: ['status'],
        where: { agencyId: tenantId },
        _count: { _all: true },
      });

      const byStatus = result.reduce((acc: Record<string, number>, item: any) => {
        acc[item.status] = item._count._all;
        return acc;
      }, {});

      const total = Object.values(byStatus).reduce((sum: number, v: number) => sum + v, 0);

      return { total, byStatus };
    } catch (error: any) {
      if (error?.code === 'P2021') {
        return { total: 0, byStatus: {} };
      }
      throw error;
    }
  }

  async getItineraryMasterCategories(req: Request) {
    // this endpoint supports existing schema without agencyId and new multi-tenant with agencyId
    try {
      return await this.prismaService.itineraryMasterCategory.findMany({
        orderBy: { createdAt: 'desc' },
      });
    } catch (error: any) {
      if (error?.code === 'P2021') {
        throw new InternalServerErrorException(
          'Itinerary master categories table is not present in the database. Run prisma migrate dev to add schema.'
        );
      }
      throw error;
    }
  }

  async createItineraryMasterCategory(req: Request, data: { key: string; label: string; description?: string }) {
    const existing = await this.prismaService.itineraryMasterCategory.findUnique({ where: { key: data.key } });
    if (existing) {
      return this.prismaService.itineraryMasterCategory.update({
        where: { id: existing.id },
        data: {
          label: data.label,
          description: data.description,
          updatedAt: new Date(),
        },
      });
    }

    return this.prismaService.itineraryMasterCategory.create({
      data: {
        key: data.key,
        label: data.label,
        description: data.description,
      },
    });
  }

  async getItineraryMasterItems(req: Request, categoryKey?: string, type?: string) {
    try {
      let category = null;
      if (categoryKey) {
        category = await this.prismaService.itineraryMasterCategory.findUnique({ where: { key: categoryKey } });
        if (!category) {
          // Return empty list for unknown category keys so frontend does not treat this as a route failure.
          return [];
        }
      }

      const filter: any = {};
      if (category) {
        filter.categoryId = category.id;
      }
      if (type) {
        filter.details = {
          path: ['type'],
          equals: type,
        };
      }

      return this.prismaService.itineraryMasterItem.findMany({
        where: filter,
        include: { media: true, category: true },
        orderBy: { createdAt: 'desc' },
      });
    } catch (error: any) {
      if (error?.code === 'P2021') {
        throw new InternalServerErrorException(
          'Itinerary master tables are missing in the database. Run prisma migrate dev/deploy, then restart the API.'
        );
      }
      throw error;
    }
  }

  async createItineraryMasterItem(req: Request, data: { categoryKey: string; name: string; type: string; destination?: string; description?: string; basePrice?: number; currency?: string; metadata?: any }) {
    try {
      let category = await this.prismaService.itineraryMasterCategory.findUnique({ where: { key: data.categoryKey } });
      if (!category) {
        // Auto-create category if missing, to support first-time usage from UI.
        category = await this.prismaService.itineraryMasterCategory.create({
          data: {
            key: data.categoryKey,
            label: data.categoryKey,
            description: `Auto-created category for ${data.categoryKey}`,
          },
        });
      }

      const detailsPayload: any = {
        ...(data.type ? { type: data.type } : {}),
        ...(data.destination ? { destination: data.destination } : {}),
        ...(data.basePrice !== undefined ? { basePrice: data.basePrice } : {}),
        ...(data.currency ? { currency: data.currency } : {}),
        ...(data.metadata || {}),
      };

      return this.prismaService.itineraryMasterItem.create({
        data: {
          categoryId: category.id,
          name: data.name,
          shortDescription: data.description,
          details: detailsPayload,
          metadata: data.metadata,
          isActive: true,
        },
      });
    } catch (error: any) {
      if (error?.code === 'P2021') {
        throw new InternalServerErrorException(
          'Itinerary master tables are missing in the database. Run prisma migrate dev/deploy, then restart the API.'
        );
      }
      throw error;
    }
  }

  async getItineraryMasterItemMedia(req: Request, itemId: string) {
    const item = await this.prismaService.itineraryMasterItem.findUnique({ where: { id: itemId } });
    if (!item) {
      throw new NotFoundException('Master item not found');
    }

    return this.prismaService.itineraryMasterItemMedia.findMany({
      where: { itemId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async addItineraryMasterItemMedia(req: Request, itemId: string, data: { objectKey: string; url: string; fileName?: string; contentType?: string }) {
    const item = await this.prismaService.itineraryMasterItem.findUnique({ where: { id: itemId } });
    if (!item) {
      throw new NotFoundException('Master item not found');
    }

    const mediaType = data.contentType?.split('/')[0] || 'file';

    return this.prismaService.itineraryMasterItemMedia.create({
      data: {
        item: { connect: { id: itemId } },
        mediaType,
        mimeType: data.contentType,
        objectKey: data.objectKey,
        bucket: 'travnet-blockchain',
        url: data.url,
        altText: data.fileName,
      },
    });
  }

  async uploadItineraryMasterItemMedia(req: Request, itemId: string, file: Multer.File) {
    const item = await this.prismaService.itineraryMasterItem.findUnique({ where: { id: itemId } });
    if (!item) {
      throw new NotFoundException('Master item not found');
    }

    const bucketName = 'itinerary-media';
    const objectKey = `itinerary-media/${itemId}/${Date.now()}-${file.originalname}`;
    const url = await this.minioService.uploadFile(bucketName, objectKey, file.buffer, file.mimetype);

    const mediaType = file.mimetype.split('/')[0] || 'file';

    return this.prismaService.itineraryMasterItemMedia.create({
      data: {
        item: { connect: { id: itemId } },
        mediaType,
        mimeType: file.mimetype,
        objectKey,
        bucket: bucketName,
        url,
        altText: file.originalname,
      },
    });
  }

  async approveItinerary(req: Request, itineraryId: string) {
    const { tenantId } = this.resolveTenantScope(req);
    const updated = await this.client.itinerary.updateMany({
      where: {
        id: itineraryId,
        agencyId: tenantId,
        status: 'PENDING',
      },
      data: {
        status: 'APPROVED',
      },
    });
    if (updated === 0) {
      throw new NotFoundException('Itinerary not found');
    }
    return { success: true };
  }

  async rejectItinerary(req: Request, itineraryId: string) {
    const { tenantId } = this.resolveTenantScope(req);
    const updated = await this.client.itinerary.updateMany({
      where: {
        id: itineraryId,
        agencyId: tenantId,
        status: 'PENDING',
      },
      data: {
        status: 'REJECTED',
      },
    });
    if (updated === 0) {
      throw new NotFoundException('Itinerary not found');
    }
    return { success: true };

  } 
//
  private generateItineraryDayId() {
    return `idy-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  private async generateItineraryId() {
    const ids = await this.client.itinerary.findMany({
      where: { id: { startsWith: 'IT-' } },
      select: { id: true },
    });

    const maxSequence = ids.reduce((max, item) => {
      const match = item.id.match(/^IT-(\d+)$/);
      if (!match) {
        return max;
      }
      const numeric = Number(match[1]);
      return Number.isFinite(numeric) ? Math.max(max, numeric) : max;
    }, 0);

    const nextSequence = maxSequence + 1;
    return `IT-${String(nextSequence).padStart(3, '0')}`;
  }

  private parseDate(value?: string) {
    if (!value) return undefined;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException(`Invalid date: ${value}`);
    }
    return date;
  }

  private buildDayPayload(day: any, defaultStartDate?: Date) {
    const parsedDate = day.date ? this.parseDate(day.date) : defaultStartDate || new Date();
    const now = new Date();
    return {
      id: day.id || this.generateItineraryDayId(),
      dayNumber: day.dayNumber || 1,
      date: parsedDate,
      title: day.title || `Day ${day.dayNumber || 1}`,
      description: day.description || null,
      activities: day.activities ?? [],
      updatedAt: now,
    };
  }

  private buildSummaryPayload(summary: any) {
    if (!summary) return undefined;
    return {
      destinationOverview: summary.destinationOverview ?? summary.destinationNotes ?? null,
      sightseeingList: summary.sightseeingList ?? summary.sightseeing ?? null,
      flightDetails: summary.flightDetails ?? summary.flights ?? null,
      hotelOptions: summary.hotelOptions ?? null,
      transferOptions: summary.transferOptions ?? summary.transfers ?? null,
      inclusions: summary.inclusions ?? null,
      exclusions: summary.exclusions ?? null,
      notes: summary.notes ?? summary.otherNotes ?? null,
      baseCost: summary.baseCost ?? null,
      taxes: summary.taxes ?? null,
      serviceFees: summary.serviceFees ?? null,
      markup: summary.markup ?? null,
      currency: summary.currency ?? summary.costCurrency ?? null,
    };
  }

  async createItinerary(req: Request, userId: string, createdBy: string, input: CreateItineraryInput) {
    if (!userId) {
      throw new BadRequestException('User ID is required to create itinerary');
    }

    const { tenantId } = this.resolveTenantScope(req);
    const now = new Date();
    const startDate = input.startDate ? this.parseDate(input.startDate) : new Date();
    const endDate = input.endDate ? this.parseDate(input.endDate) : startDate;

    const dayCreates = Array.isArray(input.days)
      ? input.days.map((day) => this.buildDayPayload(day, startDate))
      : [];

    try {
      const created = await this.client.itinerary.create({
        data: {
          id: await this.generateItineraryId(),
          agencyId: tenantId,
          title: input.title,
          destination: input.destination || 'Unassigned',
          startDate,
          endDate,
          numberOfPax: input.numberOfPax && input.numberOfPax > 0 ? input.numberOfPax : 1,
          customerName: input.customerName || 'Guest',
          customerEmail: input.customerEmail || `guest-${Date.now()}@example.com`,
          customerPhone: input.customerPhone || '',
          status: input.status || 'DRAFT',
          totalCost: input.totalCost ?? 0,
          currency: input.currency || 'USD',
          createdBy: createdBy,
          createdAt: now,
          updatedAt: now,
          ItineraryDay: dayCreates.length
            ? {
                create: dayCreates,
              }
            : undefined,
          // summary: input.summary
          //   ? {
          //       create: this.buildSummaryPayload(input.summary),
          //     }
          //   : undefined,
        },
        include: {
          ItineraryDay: true,
         // summary: true,
        },
      });

      return this.toListItem(created);
    } catch (error: any) {
      console.error('[ItinerariesService] createItinerary failed:', { input, error });
      if (error?.code === 'P2002') {
        throw new BadRequestException('Itinerary with provided unique field already exists');
      }
      throw new BadRequestException(`Itinerary creation failed: ${error?.message || 'unknown error'}`);
    }
  }

  async updateItinerary(req: Request, itineraryId: string, input: UpdateItineraryInput) {
    const { tenantId } = this.resolveTenantScope(req);

    const existing = await this.client.itinerary.findFirst({
      where: { id: itineraryId, agencyId: tenantId },
    });

    if (!existing) {
      throw new NotFoundException('Itinerary not found');
    }

    const data: Record<string, any> = {
      updatedAt: new Date(),
    };

    if (input.title !== undefined) data.title = input.title;
    if (input.destination !== undefined) data.destination = input.destination;
    if (input.startDate !== undefined) data.startDate = this.parseDate(input.startDate);
    if (input.endDate !== undefined) data.endDate = this.parseDate(input.endDate);
    if (input.numberOfPax !== undefined) data.numberOfPax = input.numberOfPax;
    if (input.customerName !== undefined) data.customerName = input.customerName;
    if (input.customerEmail !== undefined) data.customerEmail = input.customerEmail;
    if (input.customerPhone !== undefined) data.customerPhone = input.customerPhone;
    if (input.status !== undefined) data.status = input.status;
    if (input.totalCost !== undefined) data.totalCost = input.totalCost;
    if (input.currency !== undefined) data.currency = input.currency;

    if (Object.keys(data).length === 1) { // only updatedAt provided
      throw new BadRequestException('No fields provided for update');
    }

    try {
      // Save itinerary core data first
      await this.client.itinerary.update({
        where: { id: existing.id },
        data,
      });

      // Sync summary if provided
      if (input.summary) {
        const summaryPayload = this.buildSummaryPayload(input.summary);

        const existingSummary = await this.client.itinerarySummary.findFirst({
          where: { itineraryId: existing.id },
          orderBy: { createdAt: 'desc' },
        });

        if (existingSummary) {
          await this.client.itinerarySummary.update({
            where: { id: existingSummary.id },
            data: summaryPayload,
          });
        } else {
          await this.client.itinerarySummary.create({
            data: {
              ...summaryPayload,
              itineraryId: existing.id,
            },
          });
        }
      }

      // Sync days if provided
      if (Array.isArray(input.days)) {
        const parsedStart = input.startDate ? this.parseDate(input.startDate) : existing.startDate;
        const dayOps = input.days.map((day) => {
          const mapped = this.buildDayPayload(day, parsedStart);
          return this.client.itineraryDay.upsert({
            where: {
              itineraryId_dayNumber: {
                itineraryId: existing.id,
                dayNumber: mapped.dayNumber,
              },
            },
            create: {
              ...mapped,
              itineraryId: existing.id,
            },
            update: {
              date: mapped.date,
              title: mapped.title,
              description: mapped.description,
              activities: mapped.activities,
              updatedAt: new Date(),
            },
          });
        });

        await this.client.$transaction(dayOps);
      }

      // Return refreshed itinerary with days
      const refreshed = await this.client.itinerary.findFirst({
        where: { id: existing.id },
        include: {
          ItineraryDay: { orderBy: { dayNumber: 'asc' } },
          summary: {
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
        },
      });

      if (!refreshed) {
        throw new NotFoundException('Itinerary not found after update');
      }

      return this.toListItem(refreshed);
    } catch (error: any) {
      console.error('[ItinerariesService] updateItinerary failed:', { itineraryId, input, error });
      if (error?.code === 'P2002') {
        throw new BadRequestException('Itinerary update conflict: unique constraint');
      }
      throw new BadRequestException(`Itinerary update failed: ${error?.message || 'unknown error'}`);
    }
  }

  async deleteItinerary(req: Request, itineraryId: string) {
    const { tenantId } = this.resolveTenantScope(req);

    const existing = await this.client.itinerary.findFirst({
      where: { id: itineraryId, agencyId: tenantId },
    });

    if (!existing) {
      throw new NotFoundException('Itinerary not found');
    }

    await this.client.itinerary.delete({
      where: { id: existing.id },
    });

    return { success: true };
  }

  /**
   * Generate AI-powered travel service suggestions for itinerary building
   *
   * TEMPORARY IMPLEMENTATION: Currently uses Google Gemini API
   * TODO: Replace with custom AI agent in future iterations
   *
   * @param req - Express request object
   * @param userInput - User's description of desired activities
   * @param dayNumber - Day number in the itinerary for context
   * @param itineraryContext - Additional context about the trip destination
   * @returns Array of AI-generated service suggestions
   */
  async generateAiSuggestions(req: Request, userInput: string, dayNumber: number, itineraryContext?: string) {
    try {
      const apiKey = process.env.GEMINI_API_KEY || 'AIzaSyDGRS9U-7pk6ZNg-782PWtQRmCrBtVHDqU';
      console.log('Using Gemini API Key:', apiKey ? 'Key present' : 'No key found');

      // TEMPORARY: Fallback to mock data for development/testing
      // TODO: Remove this when custom AI agent is implemented
      if (!apiKey || apiKey === 'AIzaSyDGRS9U-7pk6ZNg-782PWtQRmCrBtVHDqU') {
        console.log('Using mock AI suggestions for development');
        return this.getMockAiSuggestions(userInput, dayNumber, itineraryContext);
      }

      // TEMPORARY: Google Gemini API integration
      // TODO: Replace with custom AI agent service
      const { GoogleGenerativeAI } = await import('@google/generative-ai');
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: 'gemini-1.0-pro' });

      // TEMPORARY: Gemini-specific prompt format
      // TODO: Adapt prompt for custom AI agent
      const prompt = `You are an expert travel assistant, focused on creating realistic and engaging itineraries.
Generate exactly THREE distinct travel service suggestions for "Day ${dayNumber}" of a trip.
Your output MUST be a valid JSON array of objects. Each object MUST have these EXACT keys:
- "type": (string, use 'Activity' or 'Dining')
- "title": (string, short & clear name, max 50 chars)
- "description": (string, specific details, what will they see/do, max 100 chars)
- "time_string": (string, realistic format like '08:00 AM' or '10:00 AM - 4:00 PM')

Constraints:
1. BASE your suggestions ONLY on this user's description: "${userInput}".
2. If the description is vague, use the context: "Itinerary Context: ${itineraryContext || 'A standard trip'}".
3. Ensure the title is punchy and the details are specific and exciting.
4. DO NOT include any text outside of the JSON array. Output ONLY the JSON.

Example Output:
[
  {
    "type": "Activity",
    "title": "Morning yoga session in Ubud",
    "description": "1-hour guided yoga with valley view",
    "time_string": "08:00 AM"
  },
  // ... two more services ...
]`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      // TEMPORARY: Gemini-specific JSON extraction
      // TODO: Adapt parsing for custom AI agent response format
      const jsonMatch = text.match(/\[(\s*\{.*?\}\s*,?)*\s*\]/s);
      if (!jsonMatch) {
        throw new Error('No valid JSON found in AI response');
      }

      const jsonString = jsonMatch[0];
      const suggestions = JSON.parse(jsonString);

      // Validate the structure
      if (!Array.isArray(suggestions) || suggestions.length !== 3) {
        throw new Error('Invalid suggestions format');
      }

      for (const suggestion of suggestions) {
        if (!suggestion.type || !suggestion.title || !suggestion.description || !suggestion.time_string) {
          throw new Error('Invalid suggestion structure');
        }
      }

      return suggestions;
    } catch (error) {
      console.error('AI suggestions error:', error);

      // TEMPORARY: Gemini-specific error handling
      // TODO: Update error handling for custom AI agent
      let errorMessage = 'Failed to generate AI suggestions';
      if (error.message?.includes('API key')) {
        errorMessage = 'Invalid API key. Please check your Gemini API key configuration.';
      } else if (error.message?.includes('model') || error.message?.includes('404')) {
        errorMessage = 'AI model not available. Please try again later.';
      } else if (error.message?.includes('quota') || error.message?.includes('rate limit')) {
        errorMessage = 'AI service quota exceeded. Please try again later.';
      }

      throw new InternalServerErrorException(errorMessage);
    }
  }

  /**
   * TEMPORARY: Mock AI suggestions for development/testing
   * TODO: Remove this method when custom AI agent is implemented
   *
   * @param userInput - User's description
   * @param dayNumber - Day number for context
   * @param itineraryContext - Trip context
   * @returns Mock service suggestions
   */
  /**
   * TEMPORARY: Mock AI suggestions for development/testing
   * TODO: Remove this method when custom AI agent is implemented
   *
   * Generates contextual mock suggestions based on user input keywords
   * @param userInput - User's description
   * @param dayNumber - Day number for context
   * @param itineraryContext - Trip context
   * @returns Array of mock service suggestions
   */
  private getMockAiSuggestions(userInput: string, dayNumber: number, itineraryContext?: string) {
    // Generate mock suggestions based on user input
    const suggestions = [];

    if (userInput.toLowerCase().includes('beach') || userInput.toLowerCase().includes('relax')) {
      suggestions.push(
        {
          type: 'Activity',
          title: 'Beach Relaxation Session',
          description: 'Private beach cabana with refreshments and ocean views',
          time_string: '10:00 AM - 12:00 PM'
        },
        {
          type: 'Dining',
          title: 'Beachside Seafood Lunch',
          description: 'Fresh seafood platter with local wines',
          time_string: '01:00 PM'
        },
        {
          type: 'Activity',
          title: 'Sunset Beach Walk',
          description: 'Guided walk along the shoreline at golden hour',
          time_string: '06:00 PM'
        }
      );
    } else if (userInput.toLowerCase().includes('culture') || userInput.toLowerCase().includes('history')) {
      suggestions.push(
        {
          type: 'Activity',
          title: 'Local Museum Visit',
          description: 'Explore ancient artifacts and cultural exhibits',
          time_string: '09:00 AM - 11:00 AM'
        },
        {
          type: 'Activity',
          title: 'Historical Walking Tour',
          description: 'Guided tour of historic city center',
          time_string: '02:00 PM - 04:00 PM'
        },
        {
          type: 'Dining',
          title: 'Traditional Local Cuisine',
          description: 'Authentic regional dishes in a heritage restaurant',
          time_string: '07:00 PM'
        }
      );
    } else {
      // Default suggestions
      suggestions.push(
        {
          type: 'Activity',
          title: 'Morning City Exploration',
          description: 'Discover local markets and street life',
          time_string: '08:00 AM - 10:00 AM'
        },
        {
          type: 'Dining',
          title: 'Local Café Experience',
          description: 'Coffee and pastries at a charming local spot',
          time_string: '11:00 AM'
        },
        {
          type: 'Activity',
          title: 'Afternoon Free Time',
          description: 'Relax and explore at your own pace',
          time_string: '02:00 PM - 05:00 PM'
        }
      );
    }

    return suggestions;
  }
}

