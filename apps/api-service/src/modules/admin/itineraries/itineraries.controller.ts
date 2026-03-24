import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, Res, UseGuards, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import * as Multer from 'multer';
import { AdminGuard } from "../auth/guards/admin.guard";
import { PermissionsGuard } from "../settings/rbac/guards/permissions.guard";
import { Permissions } from "../settings/rbac/decorators/permissions.decorator";
import { CurrentUser } from "../../../common/auth/keycloak/current-user.decorator";
import { KeycloakUser } from "../../../common/auth/keycloak/types";
import { ZodValidationPipe } from "../../../common/zod/zod-validation.pipe";
import { ItinerariesService } from './itineraries.service';
import { CreateItineraryInput, createItinerarySchema } from './dto/create-itinerary.schema';
import { UpdateItineraryInput, updateItinerarySchema } from './dto/update-itinerary.schema';

@ApiTags('Admin Itineraries')
@ApiBearerAuth()
@Controller()
@UseGuards(AdminGuard, PermissionsGuard) // Added PermissionsGuard
export class ItinerariesController {
  constructor(private readonly itinerariesService: ItinerariesService) {}

  @Get('api/itineraries/stats/summary')
  @Permissions('itinerary.view')
  getItinerariesStats(@Req() req: Request) {
    return this.itinerariesService.getItineraryStats(req);
  }

  @Get('api/itineraries')
  @Permissions('itinerary.view')
  listItineraries(
    @Req() req: Request,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('status') status?: string
  ) {
    return this.itinerariesService.listItineraries(req, {
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      search,
      status,
    });
  }

  @Get('api/itineraries/:id')
  @Permissions('itinerary.view')
  getItineraryById(@Req() req: Request, @Param('id') itineraryId: string) {
    return this.itinerariesService.getItineraryById(req, itineraryId);
  }

  @Post('api/itineraries')
  @Permissions('itinerary.create')
  createItinerary(
    @Req() req: Request,
    @CurrentUser() user: KeycloakUser,
    @Body(new ZodValidationPipe(createItinerarySchema)) body: CreateItineraryInput
  ) {
    const createdBy = user.name?.trim() ? user.name : user.sub;
    return this.itinerariesService.createItinerary(req, user.sub, createdBy, body);
  }

  @Patch('api/itineraries/:id')
  @Permissions('itinerary.edit')
  updateItinerary(
    @Req() req: Request,
    @Param('id') itineraryId: string,
    @Body(new ZodValidationPipe(updateItinerarySchema)) body: UpdateItineraryInput
  ) {
    return this.itinerariesService.updateItinerary(req, itineraryId, body);
  }

  @Delete('api/itineraries/:id')
  @Permissions('itinerary.delete')
  deleteItinerary(@Req() req: Request, @Param('id') itineraryId: string) {
    return this.itinerariesService.deleteItinerary(req, itineraryId);
  }

  @Get('api/itineraries/:id/pdf')
  @Permissions('itinerary.view')
  async downloadItineraryPdf(
    @Req() req: Request,
    @Param('id') itineraryId: string,
    @Res() res: Response
  ) {
    const pdfBuffer = await this.itinerariesService.getItineraryPdf(req, itineraryId);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="itinerary-${itineraryId}.pdf"`);
    res.write(pdfBuffer);
    res.end();
  }

  @Get('api/itineraries/masters/categories')
  @Permissions('itinerary.view')
  getItineraryMasterCategories(@Req() req: Request) {
    return this.itinerariesService.getItineraryMasterCategories(req);
  }

  @Post('api/itineraries/masters/categories')
  @Permissions('itinerary.edit')
  createItineraryMasterCategory(
    @Req() req: Request,
    @Body() body: { key: string; label: string; description?: string }
  ) {
    return this.itinerariesService.createItineraryMasterCategory(req, body);
  }

  @Get('api/itineraries/masters/items')
  @Permissions('itinerary.view')
  getItineraryMasterItems(
    @Req() req: Request,
    @Query('categoryKey') categoryKey?: string,
    @Query('type') type?: string
  ) {
    return this.itinerariesService.getItineraryMasterItems(req, categoryKey, type);
  }

  @Post('api/itineraries/masters/items')
  @Permissions('itinerary.edit')
  createItineraryMasterItem(
    @Req() req: Request,
    @Body() body: { categoryKey: string; name: string; type: string; destination?: string; description?: string; basePrice?: number; currency?: string; metadata?: any }
  ) {
    return this.itinerariesService.createItineraryMasterItem(req, body);
  }

  @Get('api/itineraries/masters/items/:itemId/media')
  @Permissions('itinerary.view')
  getItineraryMasterItemMedia(@Req() req: Request, @Param('itemId') itemId: string) {
    return this.itinerariesService.getItineraryMasterItemMedia(req, itemId);
  }

  @Post('api/itineraries/masters/items/:itemId/media/upload')
  @Permissions('itinerary.edit')
  @UseInterceptors(FileInterceptor('file'))
  uploadItineraryMasterItemMedia(
    @Req() req: Request,
    @Param('itemId') itemId: string,
    @UploadedFile() file: Multer.File
  ) {
    return this.itinerariesService.uploadItineraryMasterItemMedia(req, itemId, file);
  }

  @Post('api/itineraries/:id/approve')
  @Permissions('itinerary.approve')
  approveItinerary(@Req() req: Request, @Param('id') itineraryId: string) {
    return this.itinerariesService.approveItinerary(req, itineraryId);
  }

  @Post('api/itineraries/ai-suggestions')
  @Permissions('itinerary.view')
  /**
   * TEMPORARY: AI-powered service suggestions endpoint
   * TODO: Replace with custom AI agent integration
   *
   * Currently uses Google Gemini API for generating travel service suggestions
   * based on user input and itinerary context.
   */
  generateAiSuggestions(
    @Req() req: Request,
    @Body() body: { userInput: string; dayNumber: number; itineraryContext?: string }
  ) {
    return this.itinerariesService.generateAiSuggestions(req, body.userInput, body.dayNumber, body.itineraryContext);
  }

  @Post('api/itineraries/:id/reject')
  @Permissions('itinerary.approve') // Uses approve scope or custom
  rejectItinerary(@Req() req: Request, @Param('id') itineraryId: string) {
    return this.itinerariesService.rejectItinerary(req, itineraryId);
  }
}