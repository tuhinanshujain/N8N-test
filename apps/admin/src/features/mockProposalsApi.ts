import { Proposal } from "../types";

export type ProposalStatus = "Draft" | "Sent" | "Viewed" | "Accepted" | "Declined" | "Expired" | "Changes Requested";

export interface MasterItineraryDay {
  id: string;
  title: string;
  dayNumber: number;
  notes?: string;
}

export interface MasterItinerary {
  id: string;
  name: string;
  destination?: string;
  tags?: string[];
  pax?: { adults: number; children: number };
  days: MasterItineraryDay[];
  createdAt: string;
  updatedAt: string;
}

const proposalStore: Proposal[] = [];
export const itineraryMasterStore: MasterItinerary[] = [
  {
    id: "LIB-ITY-001",
    name: "Bali 5D4N Leisure",
    destination: "Bali, Indonesia",
    tags: ["leisure", "beach"],
    pax: { adults: 2, children: 1 },
    days: [
      { id: "d1", title: "Arrival & Beach", dayNumber: 1 },
      { id: "d2", title: "Ubud Highlights", dayNumber: 2 },
      { id: "d3", title: "Nusa Penida", dayNumber: 3 }
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "LIB-ITY-002",
    name: "Dubai 4D3N City Break",
    destination: "Dubai, UAE",
    tags: ["city", "family"],
    pax: { adults: 2, children: 0 },
    days: [
      { id: "d1", title: "Marina & Mall", dayNumber: 1 },
      { id: "d2", title: "Desert Safari", dayNumber: 2 }
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

// Map of proposalId -> shareId
const proposalShareStore = new Map<string, string>();

const makeId = (prefix: string) => `${prefix}-${crypto.randomUUID ? crypto.randomUUID() : Date.now()}`;

export async function mockListItineraryTemplates(): Promise<MasterItinerary[]> {
  return [...itineraryMasterStore];
}

export async function mockCreateBlankMasterItinerary(opts: { name: string; enquiryId: string }): Promise<MasterItinerary> {
  const newItinerary: MasterItinerary = {
    id: makeId("ITN"),
    name: opts.name,
    destination: "",
    pax: { adults: 2, children: 0 },
    tags: ["from-enquiry"],
    days: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  itineraryMasterStore.push(newItinerary);
  return newItinerary;
}

export async function mockCloneMasterItinerary(opts: { templateId: string; name: string; enquiryId: string }): Promise<MasterItinerary> {
  const template = itineraryMasterStore.find((i) => i.id === opts.templateId);
  if (!template) throw new Error("Template not found");
  const cloned: MasterItinerary = {
    ...template,
    id: makeId("ITN"),
    name: opts.name,
    days: template.days.map((d) => ({ ...d, id: makeId("DAY") })),
    tags: [...(template.tags ?? []), "cloned-from-template"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  itineraryMasterStore.push(cloned);
  return cloned;
}

export async function mockGetMasterItineraryById(id: string): Promise<MasterItinerary | null> {
  return itineraryMasterStore.find((itn) => itn.id === id) ?? null;
}

export async function mockCreateProposal(opts: {
  enquiryId: string;
  title: string;
  status: ProposalStatus;
  validUntil?: string;
  currency: string;
  description?: string;
  masterItineraryId: string;
}): Promise<Proposal> {
  const now = new Date().toISOString();
  const proposal: Proposal = {
    id: makeId("PRO"),
    title: opts.title,
    status: opts.status,
    value: 0,
    currency: opts.currency,
    createdDate: now,
    validUntil: opts.validUntil ?? now,
    enquiryId: opts.enquiryId,
    itineraryId: opts.masterItineraryId
  } as any;
  proposalStore.push(proposal);
  return proposal;
}

export async function mockListProposalsByEnquiry(enquiryId: string): Promise<Proposal[]> {
  return proposalStore.filter((p) => p.enquiryId === enquiryId);
}

export async function mockGetProposal(proposalId: string): Promise<Proposal | null> {
  return proposalStore.find((p) => p.id === proposalId) ?? null;
}

export async function mockCreateShareLinkForProposal(proposalId: string) {
  let existing = proposalShareStore.get(proposalId);
  if (!existing) {
    const generator = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID.bind(crypto) : null;
    existing = generator ? generator() : `${Date.now()}`;
    proposalShareStore.set(proposalId, existing);
  }

  const shareId = existing;
  const shareUrl = `/share/itinerary/${shareId}`;

  return { shareId, shareUrl };
}

export async function mockMarkProposalSent(proposalId: string) {
  const proposal = proposalStore.find((p) => p.id === proposalId);
  if (!proposal) return null;

  proposal.status = "Sent";
  proposal.updatedAt = new Date().toISOString();

  return proposal;
}

export async function mockLinkProposalItinerary(proposalId: string, itineraryId: string) {
  const proposal = proposalStore.find((p) => p.id === proposalId);
  if (!proposal) return null;

  proposal.itineraryId = itineraryId;
  proposal.updatedAt = new Date().toISOString();
  return proposal;
}

export async function mockLinkProposalToItinerary(proposalId: string, itineraryId: string) {
  const proposal = proposalStore.find((p) => p.id === proposalId);
  if (!proposal) return null;

  proposal.itineraryId = itineraryId;
  proposal.updatedAt = new Date().toISOString();
  return proposal;
}
