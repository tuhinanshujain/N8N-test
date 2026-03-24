import { adminApi } from "../api/adminApi";

export interface Enquiry {
  id: string;
  title: string;
  status: string;
  destination?: string;
  travelDateStart?: string;
  duration?: number;
  budget?: number;
  adultCount?: number;
  childCount?: number;
  infantCount?: number;
  customer?: { id: string; name: string; phone?: string };
  assignedUser?: { id: string; email: string };
  createdAt?: string;
}

export interface EnquiryFormData {
  customerName: string;
  customerEmail?: string;
  customerPhone: string;
  customerAddress?: string;
  alternatePhone?: string;
  companyName?: string;
  clientType?: string;
  preferredLanguage?: string;
  nationality?: string;
  addressStreet?: string;
  addressCity?: string;
  addressState?: string;
  addressCountry?: string;
  addressPin?: string;
  preferredDestinations?: string[];
  preferredDestinationsMeta?: any;
  title: string;
  travelDateStart?: string;
  travelDateEnd?: string;
  flexibleDates?: boolean;
  duration?: number;
  durationDays?: number;
  budget?: number;
  budgetCurrency?: string;
  budgetType?: string;
  adultCount?: number;
  childCount?: number;
  infantCount?: number;
  destination?: string;
  source?: string;
  tripType?: string;
  travelType?: string;
  preferredServices?: string[];
  hotelStarRating?: string;
  mealPlan?: string;
  roomType?: string;
  specialRequests?: string;
  visaAssistance?: boolean;
  leadSource?: string;
  referralAgent?: string;
  campaignName?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  marketingConsent?: boolean;
  priority?: string;
  tags?: string[];
  followUpDate?: string;
  assignedUserId?: string;
  assignedUserIds?: string[];
  notes?: string;
}

export const enquiryService = {
  async getAllEnquiries(params?: Record<string, any>) {
    const data = await adminApi.query<{ enquiries: { data?: Enquiry[]; items?: Enquiry[]; meta?: any; total?: number } }>(
      "Enquiries",
      { params }
    );
    return data.enquiries ?? (data as any);
  },
  async getEnquiryById(id: string) {
    const data = await adminApi.query<{ enquiry: any }>("Enquiry", { id });
    return data.enquiry ?? (data as any);
  },
  async getEnquiryStats() {
    const data = await adminApi.query<{ enquiryStats: { total: number; breakdown: Record<string, number> } }>(
      "EnquiryStats"
    );
    return data.enquiryStats ?? (data as any);
  },
  async createEnquiry(data: EnquiryFormData) {
    const response = await adminApi.mutate<{ createEnquiry: any }>("CreateEnquiry", { input: data });
    return response.createEnquiry ?? (response as any);
  },
  async updateEnquiryStatus(id: string, status: string, note?: string) {
    const response = await adminApi.mutate<{ updateEnquiryStatus: any }>("UpdateEnquiryStatus", {
      id,
      status,
      note,
    });
    return response.updateEnquiryStatus ?? response;
  },
};
