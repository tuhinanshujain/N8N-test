"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Icons } from "./Icons";
import { ServiceItem, ServiceType } from "../types";
import { listItineraryMasterItems, listItineraryMasterCategories } from "./itineraries/itineraries.api";

type TabKey = "api" | "master" | "ai";

interface Props {
  open: boolean;
  onClose: () => void;
  onAddService: (service: ServiceItem) => void;
  dayIndex: number;
  initialType?: ServiceType;
}

interface ItineraryMasterCategory {
  id: string;
  key: string;
  label: string;
  description?: string;
}

interface ItineraryMasterItem {
  id: string;
  categoryId: string;
  name: string;
  category: ItineraryMasterCategory;
  details: {
    type: ServiceType;
    destination?: string;
    basePrice?: number;
    currency?: string;
  };
  shortDescription?: string;
  metadata?: any;
}

const SERVICE_TYPES: { value: ServiceType; label: string }[] = [
  { value: "hotel", label: "Hotel" },
  { value: "flight", label: "Flight" },
  { value: "activity", label: "Activity" },
  { value: "transfer", label: "Transfer" },
  { value: "destinations", label: "Destinations" },
  { value: "meal", label: "Meal" },
  { value: "other", label: "Other" },
];

// Map service types to category key prefixes
const CATEGORY_KEY_PREFIXES: Record<ServiceType, string[]> = {
  hotel: ["hotels", "roomTypes"],
  flight: ["airlines"],
  activity: ["activities"],
  transfer: ["transferTypes"],
  destinations: ["destinations"],
  meal: ["mealPlans"],
  other: ["amenities", "supplierTiers", "proposalTemplates"],
};

// Sub-category options for filtering (frontend display only)
const SUB_CATEGORY_OPTIONS: Record<string, string[]> = {
  destinations: ["City", "Beach", "Hill Station", "Island", "Pilgrimage", "Business Hub"],
  airlines: ["Full Service", "Low Cost", "Charter"],
  hotels: ["5 star", "4 star", "3 star", "2 star", "1 star"],
  roomTypes: ["Suite", "Deluxe", "Standard", "Budget"],
  activities: ["Adventure", "Cultural", "Leisure", "Cruise", "Theme Park"],
  transferTypes: ["Airport", "Intercity", "Disposal"],
  mealPlans: ["All Inclusive", "Half Board", "Full Board", "Breakfast Only"],
  amenities: [],
  supplierTiers: [],
  proposalTemplates: [],
};

const mockApiResults = [
  { type: "hotel" as ServiceType, title: "Ubud Jungle Resort", details: "3 nights · Breakfast included", base: 180 },
  { type: "flight" as ServiceType, title: "DPS → SIN · SQ947", details: "07:30 · Economy", base: 320 },
  { type: "activity" as ServiceType, title: "Tanah Lot Sunset Tour", details: "4 hours · Private guide", base: 90 },
  { type: "transfer" as ServiceType, title: "Airport to Ubud Van", details: "Private · 6 seater", base: 60 },
  { type: "meal" as ServiceType, title: "Beachfront Dinner", details: "3-course set menu", base: 55 },
];

const aiSuggestions = [
  { title: "Morning yoga in Ubud", description: "1 hour guided session with valley view", time: "08:00 AM" },
  { title: "Full-day sightseeing", description: "Waterfalls, temples, countryside tour", time: "09:00 AM - 6:00 PM" },
  { title: "Romantic dinner", description: "Private beach cabana with 3-course meal", time: "07:00 PM" },
  { title: "Water sports pack", description: "Parasailing, jet ski, banana boat", time: "11:00 AM" },
];

const card = "border border-gray-200 rounded-xl p-3 bg-white shadow-sm";
const buttonBase =
  "px-3 py-2 rounded-lg text-sm font-semibold border transition disabled:opacity-50 disabled:cursor-not-allowed";

export function AddServiceDrawer({ open, onClose, onAddService, dayIndex, initialType = "activity" }: Props) {
  const [tab, setTab] = useState<TabKey>("api");
  const [serviceType, setServiceType] = useState<ServiceType>(initialType);
  const [searchText, setSearchText] = useState("");
  const [destination, setDestination] = useState("");
  const [category, setCategory] = useState("");
  const [subCategory, setSubCategory] = useState("");
  const [allCategories, setAllCategories] = useState<ItineraryMasterCategory[]>([]);
  const [masterItems, setMasterItems] = useState<ItineraryMasterItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch all categories on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const categories = await listItineraryMasterCategories();
        console.log('DEBUG: Fetched categories:', categories);
        setAllCategories(categories);
      } catch (error) {
        console.error("Failed to fetch categories:", error);
      } finally {
        setLoading(false);
      }
    };

    if (open) {
      fetchCategories();
    }
  }, [open]);

  // Fetch master items when service type or category changes
  useEffect(() => {
    const fetchMasterItems = async () => {
      try {
        setLoading(true);
        const params: any = {
          type: serviceType,
        };
        if (category) {
          params.categoryKey = category;
        }
        const items = await listItineraryMasterItems(params);
        setMasterItems(items);
      } catch (error) {
        console.error("Failed to fetch master items:", error);
        setMasterItems([]);
      } finally {
        setLoading(false);
      }
    };

    if (open && tab === "master") {
      fetchMasterItems();
    }
  }, [open, tab, serviceType, category]);

  // Reset category when service type changes
  useEffect(() => {
    setCategory("");
    setSubCategory("");
  }, [serviceType]);

  // Reset sub-category when category changes
  useEffect(() => {
    setSubCategory("");
  }, [category]);

  // Get categories relevant to current service type
  const relevantCategories = useMemo(() => {
    const keys = CATEGORY_KEY_PREFIXES[serviceType] || [];
    const filtered = allCategories.filter(cat => keys.includes(cat.key));
    console.log('DEBUG: serviceType:', serviceType, 'keys:', keys, 'relevantCategories:', filtered);
    return filtered;
  }, [serviceType, allCategories]);

  // Get sub-category options for the selected category
  const subCategoryOptions = useMemo(() => {
    if (!category) return [];
    const options = SUB_CATEGORY_OPTIONS[category] || [];
    console.log('DEBUG: category:', category, 'subCategoryOptions:', options);
    return options;
  }, [category]);

  const filteredApiResults = useMemo(
    () => mockApiResults.filter((r) => r.type === serviceType),
    [serviceType]
  );

  const filteredMaster = useMemo(
    () =>
      masterItems.filter(
        (item) =>
          (!searchText || item.name.toLowerCase().includes(searchText.toLowerCase())) &&
          (!destination || item.details?.destination?.toLowerCase().includes(destination.toLowerCase())) &&
          (!subCategory || 
            item.name.toLowerCase().includes(subCategory.toLowerCase()) ||
            item.shortDescription?.toLowerCase().includes(subCategory.toLowerCase()) ||
            JSON.stringify(item.metadata || {}).toLowerCase().includes(subCategory.toLowerCase())
          )
      ),
    [masterItems, searchText, destination, subCategory]
  );

  const buildService = (payload: {
    type: ServiceType;
    title: string;
    description?: string;
    location?: string;
    time?: string;
    base: number;
  }): ServiceItem => {
    const sellingAdult = payload.base * 1.3;
    const sellingChild = payload.base * 0.8;
    const adults = 2;
    const children = 0;
    const total = sellingAdult * adults + sellingChild * children;
    return {
      id: `svc-${payload.type}-${Date.now()}`,
      type: payload.type,
      title: payload.title,
      description: payload.description,
      location: payload.location,
      time: payload.time,
      vendor: "Unassigned",
      cost: {
        baseCost: payload.base,
        taxPercent: 10,
        markupPercent: 15,
        sellingAdult,
        sellingChild,
        adults,
        children,
        total,
      },
    };
  };

  const handleAdd = (payload: { type: ServiceType; title: string; description?: string; location?: string; time?: string; base: number }) => {
    const service = buildService(payload);
    onAddService(service);
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/30" onClick={onClose} />
      <div className="w-full max-w-md bg-white h-full shadow-2xl p-5 overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs text-gray-500 uppercase font-semibold">Add Service</p>
            <p className="text-lg font-bold text-gray-900">Add Service to Day {dayIndex}</p>
            <p className="text-xs text-gray-500 mt-1">Choose method: API / Master / AI</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg bg-gray-100 text-gray-500 hover:bg-gray-200">
            <Icons.Close size={16} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 mb-4">
          {(["api", "master", "ai"] as TabKey[]).map((key) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`${buttonBase} ${
                tab === key
                  ? "bg-orange-50 text-primary-700 border-orange-200"
                  : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
              }`}
            >
              {key === "api" ? "From API" : key === "master" ? "From Master" : "From AI"}
            </button>
          ))}
        </div>

        {/* Service type selector */}
        <div className="mb-4">
          <label className="text-xs text-gray-600 font-semibold mb-1 block">Service Type</label>
          <select
            value={serviceType}
            onChange={(e) => setServiceType(e.target.value as ServiceType)}
            className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
          >
            {SERVICE_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        {/* Tab content */}
        {tab === "api" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <input className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="Destination / From" />
              <input className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="To / Drop (if needed)" />
              <input className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="Date" />
              <input className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="Pax / Nights" />
            </div>
            <button className="w-full px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-semibold shadow-sm hover:bg-primary-600">
              Search
            </button>
            <div className="space-y-3">
              {filteredApiResults.map((item) => (
                <div key={item.title} className={card}>
                  <p className="text-sm font-semibold text-gray-900">{item.title}</p>
                  <p className="text-xs text-gray-600">{item.details}</p>
                  <p className="text-xs text-gray-500 mt-1">Base: ${item.base}</p>
                  <div className="mt-2 flex justify-end">
                    <button
                      onClick={() =>
                        handleAdd({
                          type: item.type,
                          title: item.title,
                          description: item.details,
                          base: item.base,
                        })
                      }
                      className="px-3 py-1.5 bg-primary-500 text-white rounded-lg text-xs font-semibold hover:bg-primary-600"
                    >
                      Add to Day
                    </button>
                  </div>
                </div>
              ))}
              {filteredApiResults.length === 0 && <p className="text-sm text-gray-600">No mock results for this type.</p>}
            </div>
          </div>
        )}

        {tab === "master" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <input
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm"
                placeholder="Search master items..."
              />
              <input
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm"
                placeholder="Destination"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm col-span-2"
                disabled={loading || relevantCategories.length === 0}
              >
                <option value="">Select Category</option>
                {relevantCategories.map((cat) => (
                  <option key={cat.id} value={cat.key}>
                    {cat.label}
                  </option>
                ))}
              </select>
              {category && subCategoryOptions.length > 0 && (
                <select
                  value={subCategory}
                  onChange={(e) => setSubCategory(e.target.value)}
                  className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm col-span-2"
                >
                  <option value="">All Options</option>
                  {subCategoryOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              )}
            </div>
            <div className="space-y-3">
              {loading ? (
                <p className="text-sm text-gray-600">Loading items...</p>
              ) : filteredMaster.length > 0 ? (
                filteredMaster.map((item) => (
                  <div key={item.id} className={card}>
                    <p className="text-sm font-semibold text-gray-900">{item.name}</p>
                    <p className="text-xs text-gray-600">{item.details?.destination || 'No location'}</p>
                    <p className="text-xs text-gray-500 mt-1">Base: ${item.details?.basePrice || 0}</p>
                    <div className="mt-2 flex justify-end">
                      <button
                        onClick={() =>
                          handleAdd({
                            type: item.details.type,
                            title: item.name,
                            description: `Master item · ${item.shortDescription || ''}`,
                            location: item.details?.destination || '',
                            base: item.details?.basePrice || 0,
                          })
                        }
                        className="px-3 py-1.5 bg-primary-500 text-white rounded-lg text-xs font-semibold hover:bg-primary-600"
                      >
                        Add to Day
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-600">No master items found.</p>
              )}
            </div>
          </div>
        )}

        {tab === "ai" && (
          <div className="space-y-4">
            <textarea
              className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
              rows={3}
              placeholder="Describe what you want to add for this day..."
            />
            <div className="flex flex-wrap gap-2 text-xs">
              {["Morning activity", "Full day sightseeing", "Romantic dinner", "Water sports"].map((chip) => (
                <span key={chip} className="px-3 py-1 rounded-full bg-gray-100 text-gray-700 border border-gray-200">
                  {chip}
                </span>
              ))}
            </div>
            <button className="px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-semibold shadow-sm hover:bg-primary-600 w-full">
              Generate Suggestions
            </button>
            <div className="space-y-3">
              {aiSuggestions.map((item) => (
                <div key={item.title} className={card}>
                  <p className="text-sm font-semibold text-gray-900">{item.title}</p>
                  <p className="text-xs text-gray-600">{item.description}</p>
                  {item.time && <p className="text-xs text-gray-500 mt-1">{item.time}</p>}
                  <div className="mt-2 flex justify-end">
                    <button
                      onClick={() =>
                        handleAdd({
                          type: "activity",
                          title: item.title,
                          description: item.description,
                          time: item.time,
                          base: 80,
                        })
                      }
                      className="px-3 py-1.5 bg-primary-500 text-white rounded-lg text-xs font-semibold hover:bg-primary-600"
                    >
                      Add to Day
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
