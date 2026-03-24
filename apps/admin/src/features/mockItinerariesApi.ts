import { createBlankItinerary, ItineraryDetail, mockItineraries } from "./itineraries/components/ItineraryBuilder";
import { Itinerary, Proposal } from "../types";
import { MasterItinerary, itineraryMasterStore as proposalMasterStore, mockGetMasterItineraryById } from "./mockProposalsApi";

const itineraryMasterStore: Record<string, ItineraryDetail> = { ...mockItineraries };

const makeId = (prefix = "ITN") => {
  const generator = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `${Date.now()}`;
  return `${prefix}-${generator}`;
};

const masterToDetail = (master: MasterItinerary): ItineraryDetail => ({
  id: master.id,
  name: master.name,
  destinations: master.destination ? [master.destination] : [],
  status: "Draft",
  validUntil: master.updatedAt,
  pax: { adults: master.pax?.adults ?? 2, children: master.pax?.children ?? 0 },
  days: master.days.map((d, idx) => ({
    id: d.id || `day-${idx + 1}`,
    dayNumber: d.dayNumber ?? idx + 1,
    date: `Day ${d.dayNumber ?? idx + 1}`,
    title: d.title || `Day ${d.dayNumber ?? idx + 1}`,
    notes: d.notes,
    services: []
  }))
});

const detailToMaster = (detail: ItineraryDetail): MasterItinerary => ({
  id: detail.id,
  name: detail.name,
  destination: detail.destinations?.[0] ?? "",
  pax: detail.pax,
  tags: [],
  days: detail.days.map((d) => ({ id: d.id, title: d.title, dayNumber: d.dayNumber, notes: d.notes })),
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
});

export async function mockGetItineraryById(itineraryId: string): Promise<ItineraryDetail | null> {
  let itn = itineraryMasterStore[itineraryId];
  if (!itn) {
    const master = await mockGetMasterItineraryById(itineraryId);
    if (master) {
      itn = masterToDetail(master);
      itineraryMasterStore[itineraryId] = itn;
    }
  }
  return itn
    ? {
        ...itn,
        days: itn.days.map((d) => ({
          ...d,
          services: d.services.map((s) => ({ ...s, cost: { ...s.cost } }))
        }))
      }
    : null;
}

export async function mockSaveItineraryToMaster(itinerary: ItineraryDetail): Promise<ItineraryDetail> {
  const id = itinerary.id || makeId();
  const now = new Date().toISOString();
  const existing = itineraryMasterStore[id];
  const saved: ItineraryDetail = {
    ...existing,
    ...itinerary,
    id,
    validUntil: itinerary.validUntil || existing?.validUntil || now,
    name: itinerary.name || existing?.name || "New Itinerary",
    days: (itinerary.days || existing?.days || []).map((d) => ({
      ...d,
      services: d.services.map((s) => ({ ...s, cost: { ...s.cost } }))
    }))
  };
  itineraryMasterStore[id] = saved;
  const masterShape = detailToMaster(saved);
  const existingIdx = proposalMasterStore.findIndex((m) => m.id === saved.id);
  if (existingIdx >= 0) {
    proposalMasterStore[existingIdx] = masterShape;
  } else {
    proposalMasterStore.push(masterShape);
  }
  return saved;
}

export function mockCreateBlankItineraryForProposal(proposal?: Proposal): ItineraryDetail {
  const id = proposal?.itineraryId || proposal?.id || makeId("ITN-PRO");
  const draft = createBlankItinerary(id);
  itineraryMasterStore[id] = draft;
  return draft;
}

export { itineraryMasterStore };

export async function mockListMasterItineraries(): Promise<Itinerary[]> {
  return Object.values(itineraryMasterStore).map((itn) => ({
    id: itn.id,
    title: itn.name,
    enquiryId: "",
    adults: itn.pax.adults,
    children: itn.pax.children,
    days: itn.days.map((d) => ({
      id: d.id,
      dayNumber: d.dayNumber,
      title: d.title,
      date: d.date,
      location: "",
      items: []
    }))
  }));
}
