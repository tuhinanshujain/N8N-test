# Itineraries Module Documentation

## 1. Overview

This document describes the complete Itineraries functional flow for the Travnet admin workspace. The goal is to provide a single-source-of-truth for developers and AI agents to understand and maintain itinerary creation, update, and listing behaviour in the codebase.

Key components:
- `apps/admin/src/features/itineraries/pages/ItineraryListPage.tsx`
- `apps/admin/src/features/itineraries/components/ItineraryBuilder.tsx`
- `apps/admin/src/features/itineraries/itineraries.api.ts`
- `apps/api-service/src/modules/admin/itineraries/itineraries.controller.ts`
- `apps/api-service/src/modules/admin/itineraries/itineraries.service.ts`
- `apps/api-service/prisma/schema.prisma` (Itinerary/ItineraryDay models)

## 2. User flow: sidebar -> create -> save

1. User clicks **Itineraries** icon in sidebar.
2. `ItineraryListPage` mounts and fetches list from `/v1/api/itineraries`.
3. User clicks `+ Create Itinerary` (or duplicates existing itinerary).
4. `handleCreate()` in `ItineraryListPage` builds default payload:
   - title: `New Itinerary`
   - destination: `Unassigned`
   - date range (today, tomorrow)
   - pax = 2
   - days[0] with dayNumber=1 and no activities
5. Calls `createItinerary(payload)` from `itineraries.api`, which calls `adminApi.restPost('/itineraries')`.
6. Backend `ItinerariesController.createItinerary` receives request:
   - `x-tenant-id` validated in `resolveTenantScope`.
   - user identity extracted from Keycloak (with `user.name` fallback to `sub`).
7. Backend `ItinerariesService.createItinerary` does:
   - assign new ID: `IT-XXX` (seq from existing IDs)
   - sets `createdBy` to username
   - handles `destination` and `status`
   - inserts nested `ItineraryDay` if provided
   - returns converted list item shape (includes `destinations`, `dayCount`)
8. `ItineraryListPage` receives result, inserts into local state and opens builder route.

## 3. Itinerary builder details

`ItineraryBuilder.tsx` has full proposal editor and day management.

- `createBlankItinerary(id)` builds default structure:
  - `name: 'New Itinerary'`
  - `destinations: ['Unassigned']`
  - `days: [DayPlan]`
  - `summary` etc.

- `useEffect` loads data if `itineraryId` is in route:
  - `getItineraryById(itineraryId)` returns item with `days` (or fallback old `ItineraryDay`)
  - maps DB API payload to internal `ItineraryDetail`.

- User edits:
  - click title opens inline input
  - click destination opens inline input
  - day operations create/duplicate/delete
  - service operations (`manual/API/master/AI`) add to day `services` array

- `saveItinerary()`:
  - payload maps local state fields into API shape:
    - `title`, `destination`, `startDate`, `endDate`, `numberOfPax`, `customerName`, `status`, `totalCost`, `currency`
    - `days: [ {id, dayNumber, date, title, description, activities} ]`
  - calls `createItinerary` or `updateItinerary`
  - invalidates react-query cache: `queryClient.invalidateQueries(['itineraries','list'])`

## 4. API contract (admin API layer)

`itineraries.api.ts` defines:
- `createItinerary(data: ItineraryInput)` => POST `/itineraries`
- `updateItinerary(id,data)` => PATCH `/itineraries/:id`
- `listItineraries(params)` => GET `/itineraries`
- `getItineraryById(id)` => GET `/itineraries/:id`

Itinerary payload from UI to server:
- title: string
- destination: string
- startDate/endDate: ISO string
- numberOfPax, customerName, customerEmail, customerPhone, status, totalCost, currency
- days: array of day objects with activities JSON

API response includes at least:
- id, title, destination, destinations, status, createdBy, createdAt, updatedAt
- ItineraryDay items in `days` or in `ItineraryDay` fallback by backend.

## 5. Backend service behavior

`createItinerary`:
- tenant resolve ensures `agencyId` from `x-tenant-id` or user (fallbacks)
- newly generated IDs with `IT-XXX` semantic
- set `createdBy` from user name
- `ItineraryDay` entries are mapped through `buildDayPayload`, giving default IDs (`idy-...`) and `updatedAt`
- nested relation create with `ItineraryDay` for Prisma

`updateItinerary`:
- fetch existing itinerary by `id` + tenant
- build data object only for changed fields
- update base itinerary row
- if `input.days` exists, `upsert` each day using unique `itineraryId_dayNumber` to avoid duplicates

`toListItem` DTO mapping:
- coatings for legacy or new field names:
  - `days out of ItineraryDay`
  - `destinations` from either `destination` or array
- adds derived `dayCount` and maps day fields.

## 6. Prisma Data Model

`schema.prisma`:

```
model Itinerary {
  id String @id
  title String
  destination String
  startDate DateTime
  endDate DateTime
  numberOfPax Int
  customerName String
  customerEmail String
  customerPhone String?
  totalCost Float @default(0)
  currency String @default("USD")
  status ItineraryStatus @default(DRAFT)
  agencyId String
  createdBy String
  createdAt DateTime @default(now())
  updatedAt DateTime
  ItineraryDay ItineraryDay[]
  @@index([agencyId])
}

model ItineraryDay {
  id String @id
  itineraryId String
  dayNumber Int
  date DateTime
  title String
  description String?
  activities Json
  createdAt DateTime @default(now())
  updatedAt DateTime
  Itinerary Itinerary @relation(fields: [itineraryId], references: [id], onDelete: Cascade)
  @@unique([itineraryId, dayNumber])
}
```

### important constraints
- `ItineraryDay` unique per itinerary by dayNumber.
- no deletion logic enforced in user flow (should keep DB records intact).

## 7. Front-end cache + sorting

`ItineraryListPage`:
- React Query keys: `['itineraries','list']`
- preexisting behavior was stale cache; now `staleTime:0`, `refetchOnMount:'always'`, `refetchOnWindowFocus:true`
- `useEffect` deep-checks row values and updates state when any meaningful field (name/destination/createdBy/status) changes.

Sort order:
- loading `listItineraries` in backend now orders by `id` asc in `findMany`.

## 8. Error handling and alerts

- client shows generic `Failed to save itinerary` and logs full error.
- detailed message is in list page create/duplicate flows from `error?.response?.data`
- backend throws `BadRequestException` for:
  - missing tenant header
  - missing user
  - unique restriction conflict (P2002)

## 9. Key current patterns to keep robust

- Keep `createdBy` as user name string in DB for readability.
- Keep all keys stable in UI (`id`, `name`, `destinations`).
- Use explicit `destinations` array in builder and list; persist singular `destination` in DB.
- Keep `ItineraryDay.activities` as JSON typed leaf (service content structure). The UI uses `activities` as service list.

## 10. How to change behavior safely

- If switching order to `updatedAt`, update backend `listItineraries` orderBy accordingly.
- If destination becomes multi-value in data model, update `toListItem` conversion and `ItineraryBuilder` mapping.
- For atomic company-wide ID generation, switch `generateItineraryId` to database sequence in next migration.

---

# AI Agent training section (Itineraries domain)

This section is written so an AI agent can operate on the itinerary module with low risk.

## 10.1 Goal definition

- Provide, update, save, and display itinerary objects in admin UI.
- Ensure changes propagate immediately to list view without manual refresh.
- Preserve DB rows; avoid deletion, only update and upsert.

## 10.2 Core objects

`Itinerary` (db row)
- ID: `IT-###`
- title/name
- destination (current code uses singular, list uses array derived from it)
- start/end date
- pax and customer fields
- status Draft/Pending/Approved/Rejected and derived list status
- tracking: `createdBy` (user.name), `createdAt`, `updatedAt`

`ItineraryDay` (relation)
- ID `idy-...`
- itineraryId FK
- dayNumber unique within itinerary
- date, title, description
- activities as JSON array (service objects)
- updatedAt

## 10.3 Operation flows

### Create itinerary (UX)
- from list page `handleCreate`
- minimal default day and destination
- call API create endpoint

### Save itinerary (builder)
- `saveItinerary` chooses `create` or `update`
- maps `itinerary.destinations[0]` to `destination`
- maps day and service structure fields directly
- invalidates cache key for list

### Backend create endpoint
- user context from Keycloak
- tenant validation + fallback
- generates semantic ID
- inserts itinerary + nested ItineraryDay

### Backend update endpoint
- it fetches existing itinerary first
- updates changed fields only
- upserts itinerary days by `itineraryId_dayNumber` to prevent P2002 unique constraint

### Read route
- `getItineraryById` includes days, sort by dayNumber
- UI builder maps `raw.days` or `raw.ItineraryDay` into internal structure

## 10.4 Common failure modes

- `x-tenant-id` missing → 400
- `P2002 unique` on itinerary day insert -> currently converted to conflict message
- stale UI state due query caching or bad equal check (already fixed)

## 10.5 Suggested rules for implementation

1. Always preserve existing rows (as requested by product: no deletion). If needing deletion, use soft delete or flag.
2. When extending schema (e.g., multiple destinations), ensure both list and builder map properly.
3. Keep `createdBy` tied to human-readable identity from auth;
4. Maintain day uniqueness by `itineraryId+dayNumber` in upsert path.
5. Re-run `npm run build` for both apps after code changes; ignore existing unrelated TS issues in other modules.

## 10.6 Suggested test checks for AI-generated code changes

- create itinerary with one day and one service; reload list and builder; check destination + name + createdBy.
- update itinerary title and destination; `ItineraryListPage` reflects changes immediately.
- upsert same day number with new title; no P2002.
- create 3 itineraries; IDs should be ascending in list when sorted by ID.
- query stale-time and invalidation behavior remains robust.

----

## 11. Comments in source files (non-data changes)

- In `ItineraryBuilder`: there are explicit notes on fields.
- In `ItinerariesService`: `createItinerary/updateItinerary`, `buildDayPayload`, and tenant resolution are annotated.

*(For additional inline comments in code, inspect the same files next to method definitions).* 

## 13. Itinerary Master (destinations, airlines, hotels, room types, activities)

- New Prisma models (see `apps/api-service/prisma/schema.prisma`):
  - `ItineraryMasterCategory`
  - `ItineraryMasterItem`
  - `ItineraryMasterItemMedia`
- New routes in `ItinerariesController`:
  - GET `/v1/api/itineraries/masters/categories`
  - POST `/v1/api/itineraries/masters/categories`
  - GET `/v1/api/itineraries/masters/items` (query `categoryKey`, `type`)
  - POST `/v1/api/itineraries/masters/items`
  - GET `/v1/api/itineraries/masters/items/:itemId/media`
  - POST `/v1/api/itineraries/masters/items/:itemId/media`
- Intent:
  - All master entries for itinerary builder derive from this same info store.
  - UI: `MasterSettings` section will call these endpoints and persist on save.
  - Itinerary builder: `drawerTab='master'` loads from `listItineraryMasterItems` and `addFromMaster` adds selected item to day services.

### 13.1 Workflow

1. User adds a master entry in Settings (e.g. Hotel Inventory).
2. `MasterSettings` calls `createItineraryMasterItem({ categoryKey: 'hotels', ... })`.
3. Backend writes row in `itinerary_master_items` with a `categoryId` for the selected category.
4. In itinerary builder, selecting the Master tab loads items via `/itineraries/masters/items?categoryKey=hotels`.
5. User selects an item; it is converted into day service and added to itinerary.

### 13.2 Media handling

- To upload media, set object metadata in MinIO first (bucket from `MINIO_BUCKET_NAME`).
- Save `objectKey` and URL in `ItineraryMasterItemMedia` with `POST /itineraries/masters/items/:itemId/media`.
- Playback from interface by reading `GET /itineraries/masters/items/:itemId/media` and rendering `url`.
 

## 12. PDF export API in Itineraries

### 12.1 New endpoint

- Backend route: `GET /v1/api/itineraries/:id/pdf`
- Controller: `apps/api-service/src/modules/admin/itineraries/itineraries.controller.ts` (`downloadItineraryPdf`)
- Service: `apps/api-service/src/modules/admin/itineraries/itineraries.service.ts` (`getItineraryPdf`)

### 12.2 Generation flow

1. `getItineraryPdf` calls `getItineraryById(req, id)`.
2. It maps itinerary object to HTML via `buildItineraryPdfHtml(itinerary)`.
3. **Puppeteer path**
   - Launch Chrome: `puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] })`
   - Render HTML: `page.setContent(html, { waitUntil: 'networkidle0' })`
   - Generate PDF: `page.pdf({ format: 'A4', printBackground: true, margin: { top: '20px', bottom: '20px', left: '20px', right: '20px' } })`
   - Validate PDF signature by checking first 4 bytes are `%PDF`.
4. **Fallback path** (if Puppeteer fails): `generatePdfWithPdfKit(itinerary)`.
   - Overwrites same data and summary fields in a PDFKit document.
   - Uses event listeners: `data`, `end`, `error`.
   - Final buffer validated for `%PDF` header.
5. Controller sets response headers:
   - `Content-Type: application/pdf`
   - `Content-Disposition: attachment; filename="itinerary-<id>.pdf"`

### 12.3 Front-end integration

- `apps/admin/src/api/adminApi.ts` adds `restGetBlob(url)`; already in code base.
- `ItineraryBuilder.tsx` (`handlePreview`) calls `adminApi.restGetBlob(`/itineraries/${itinerary.id}/pdf`)`.
- Uses `window.URL.createObjectURL` and `<a>` download link for file save.

### 12.4 Error handling

- `getItineraryPdf` throws `NotFoundException` if itinerary missing.
- `InternalServerErrorException` for generation failure in both paths.
- If PDF binary check fails, both paths log details and error out rather than sending corrupted content.

### 12.5 Notes

- Keep Puppeteer in dependencies for core output quality. If host environment cannot run Puppeteer binaries, the PDFKit fallback is a safety net.
- For improved styling and layout, update `buildItineraryPdfHtml` and fallback output in one place.
- Keep this documentation in sync with service method comments in source.

## 14. AI-Powered Service Suggestions

**TEMPORARY IMPLEMENTATION**: Currently uses Google Gemini API for AI suggestions. This will be replaced with a custom AI agent in future iterations.

### 14.1 Overview

The AI suggestions feature allows users to generate contextual travel service suggestions by describing their needs in natural language. The system generates 3 relevant suggestions (Activities or Dining) with titles, descriptions, and time slots.

### 14.2 Current Implementation

- **Frontend**: `ItineraryBuilder.tsx` drawer tab "From AI"
- **Backend**: `POST /api/itineraries/ai-suggestions` endpoint
- **AI Provider**: Google Gemini API (temporary)
- **Fallback**: Mock data for development when API key is invalid

### 14.3 User Flow

1. User opens "Add Service" drawer in itinerary builder
2. Selects "From AI" tab
3. Enters description (e.g., "beach activities", "cultural experience")
4. Clicks "Generate Suggestions"
5. System returns 3 AI-generated suggestions
6. User can add any suggestion to their itinerary day

### 14.4 API Contract

**Request**:
```typescript
POST /api/itineraries/ai-suggestions
{
  "userInput": "beach activities",
  "dayNumber": 1,
  "itineraryContext": "Bali trip"
}
```

**Response**:
```typescript
[
  {
    "type": "Activity",
    "title": "Beach Relaxation Session",
    "description": "Private beach cabana with refreshments",
    "time_string": "10:00 AM - 12:00 PM"
  }
  // ... 2 more suggestions
]
```

### 14.5 Technical Implementation

**Backend** (`itineraries.service.ts`):
- `generateAiSuggestions()`: Main method with Gemini integration
- `getMockAiSuggestions()`: Fallback mock data generator
- Uses regex JSON extraction from AI responses
- Validates response structure (exactly 3 suggestions)

**Frontend** (`ItineraryBuilder.tsx`):
- AI state management: `aiUserInput`, `aiSuggestions`, `aiLoading`, `aiError`
- `handleGenerateAiSuggestions()`: API call handler
- `addFromAi()`: Converts AI suggestion to service item
- Defensive rendering with `Array.isArray()` checks

### 14.6 Configuration

**Environment Variables**:
```env
GEMINI_API_KEY=your_api_key_here
```

**Current Model**: `gemini-1.0-pro`

### 14.7 Future Migration Notes

**TODO**: Replace Gemini integration with custom AI agent:
- Update prompt format for new AI agent
- Modify response parsing logic
- Adapt error handling
- Update API endpoints if needed
- Remove mock data fallback
- Update UI components for new response format

**Files to modify**:
- `apps/api-service/src/modules/admin/itineraries/itineraries.service.ts`
- `apps/admin/src/features/itineraries/components/ItineraryBuilder.tsx`
- `apps/admin/src/features/itineraries/itineraries.api.ts`
- Environment configuration

### 14.8 Error Handling

- **API Key Issues**: Falls back to mock data with user notification
- **Model Unavailable**: Returns user-friendly error message
- **Invalid Response**: Validates AI response structure
- **Network Errors**: Graceful error display in UI

### 14.9 Testing

**Mock Data Keywords**:
- "beach" → Beach-themed suggestions
- "culture"/"history" → Museum/cultural suggestions
- Other → General activity suggestions

**Real AI**: Requires valid `GEMINI_API_KEY` in environment
