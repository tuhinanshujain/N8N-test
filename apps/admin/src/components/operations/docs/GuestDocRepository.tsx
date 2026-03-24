"use client";

// Intended use: inside /operations-new/bookings/[id] Trip Command Center

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  CloudDownload,
  FilePlus2,
  Menu,
  Shield,
  UploadCloud,
  User,
  UserPlus,
  Users,
} from "lucide-react";
import clsx from "clsx";

type PassengerType = "Adult" | "Child" | "Infant";
type VisaStatus = "Not Required" | "Pending Docs" | "Applied" | "Approved" | "Rejected";
type DocStatus = "uploaded" | "missing";
type DocType = "Passport Front" | "Passport Back" | "Visa" | "Insurance";

interface PassengerDoc {
  type: DocType;
  url: string;
  status: DocStatus;
  expiry?: string;
}

interface PassportDetails {
  number: string;
  expiry: string;
  issueCountry: string;
}

interface Passenger {
  id: string;
  name: string;
  type: PassengerType;
  passportDetails: PassportDetails | null;
  visaStatus: VisaStatus;
  documents: PassengerDoc[];
}

const MOCK_PASSENGERS: Passenger[] = [
  {
    id: "p1",
    name: "Amit Verma",
    type: "Adult",
    passportDetails: { number: "N9992211", expiry: "2026-05-10", issueCountry: "IN" },
    visaStatus: "Approved",
    documents: [
      { type: "Passport Front", url: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=400&q=60", status: "uploaded", expiry: "2026-05-10" },
      { type: "Passport Back", url: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=400&q=60", status: "uploaded" },
      { type: "Visa", url: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=400&q=60", status: "uploaded" },
      { type: "Insurance", url: "", status: "missing" },
    ],
  },
  {
    id: "p2",
    name: "Priya Verma",
    type: "Adult",
    passportDetails: { number: "N9992212", expiry: "2025-02-01", issueCountry: "IN" },
    visaStatus: "Applied",
    documents: [
      { type: "Passport Front", url: "", status: "missing", expiry: "2025-02-01" },
      { type: "Passport Back", url: "", status: "missing" },
      { type: "Visa", url: "", status: "uploaded" },
      { type: "Insurance", url: "", status: "missing" },
    ],
  },
  {
    id: "p3",
    name: "Rhea Verma",
    type: "Child",
    passportDetails: { number: "C2211999", expiry: "2025-12-20", issueCountry: "IN" },
    visaStatus: "Pending Docs",
    documents: [
      { type: "Passport Front", url: "", status: "missing", expiry: "2025-12-20" },
      { type: "Passport Back", url: "", status: "missing" },
      { type: "Insurance", url: "", status: "missing" },
    ],
  },
  {
    id: "p4",
    name: "Arjun Verma",
    type: "Child",
    passportDetails: null,
    visaStatus: "Not Required",
    documents: [
      { type: "Passport Front", url: "", status: "missing" },
      { type: "Passport Back", url: "", status: "missing" },
      { type: "Insurance", url: "", status: "missing" },
    ],
  },
];

const visaColors: Record<VisaStatus, string> = {
  "Not Required": "bg-slate-100 text-slate-700 border-slate-200",
  "Pending Docs": "bg-orange-100 text-orange-800 border-orange-200",
  Applied: "bg-blue-50 text-blue-700 border-blue-200",
  Approved: "bg-green-100 text-green-700 border-green-200",
  Rejected: "bg-red-100 text-red-700 border-red-200",
};

const visaOrder: VisaStatus[] = ["Pending Docs", "Applied", "Approved", "Rejected", "Not Required"];

const docTypesOrdered: DocType[] = ["Passport Front", "Passport Back", "Visa", "Insurance"];

const Badge = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <span
    className={clsx(
      "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold",
      className
    )}
  >
    {children}
  </span>
);

const ProgressBar = ({ value, color }: { value: number; color: string }) => (
  <div className="h-2 w-full rounded-full bg-slate-100">
    <div className="h-2 rounded-full" style={{ width: `${Math.min(100, Math.max(0, value))}%`, backgroundColor: color }} />
  </div>
);

const Avatar = ({ name }: { name: string }) => {
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-700">
      {initials}
    </div>
  );
};

export default function GuestDocRepository() {
  const [passengers, setPassengers] = useState<Passenger[]>(MOCK_PASSENGERS);
  const [uploadModal, setUploadModal] = useState<{ open: boolean; passenger: Passenger | null; docType: DocType | null }>({
    open: false,
    passenger: null,
    docType: null,
  });

  const readiness = useMemo(() => {
    const total = passengers.length;
    const passportsCollected = passengers.filter((p) => {
      const hasFront = p.documents.find((d) => d.type === "Passport Front" && d.status === "uploaded");
      const hasBack = p.documents.find((d) => d.type === "Passport Back" && d.status === "uploaded");
      return Boolean(hasFront && hasBack);
    }).length;
    const visasApproved = passengers.filter((p) => p.visaStatus === "Approved" || p.visaStatus === "Not Required").length;
    const validityWarnings = passengers.filter((p) => {
      if (!p.passportDetails?.expiry) return false;
      const days = daysUntil(p.passportDetails.expiry);
      return days < 180;
    }).length;
    return { total, passportsCollected, visasApproved, validityWarnings };
  }, [passengers]);

  const handleUpload = (url = "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=400&q=60", expiry?: string) => {
    if (!uploadModal.passenger || !uploadModal.docType) return;
    setPassengers((prev) =>
      prev.map((p) =>
        p.id === uploadModal.passenger?.id
          ? {
              ...p,
              documents: upsertDoc(p.documents, {
                type: uploadModal.docType!,
                url,
                status: "uploaded",
                expiry,
              }),
            }
          : p
      )
    );
    setUploadModal({ open: false, passenger: null, docType: null });
  };

  const handleVisaChange = (pid: string, newStatus: VisaStatus) => {
    setPassengers((prev) => prev.map((p) => (p.id === pid ? { ...p, visaStatus: newStatus } : p)));
  };

  const handleRequestMissing = () => {
    console.log("Request missing docs sent via WhatsApp");
  };

  const handleDownloadAll = () => {
    console.log("Download all passports triggered");
  };

  const renderDocSlot = (passenger: Passenger, docType: DocType) => {
    if (docType === "Visa" && passenger.visaStatus === "Not Required") return null;
    const doc = passenger.documents.find((d) => d.type === docType);
    const isUploaded = doc?.status === "uploaded";
    const onClick = () => setUploadModal({ open: true, passenger, docType });
    return (
      <button
        key={docType}
        onClick={onClick}
        className={clsx(
          "group relative flex h-28 w-full flex-col items-center justify-center rounded-xl border text-xs font-semibold transition-all",
          isUploaded ? "border-green-200 bg-green-50 hover:shadow-md" : "border-dashed border-slate-300 bg-white hover:border-[#FF6A1A] hover:bg-orange-50/50"
        )}
      >
        {isUploaded ? (
          <>
            <div className="h-14 w-full overflow-hidden rounded-lg bg-white shadow-inner">
              <div className="h-full w-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-[10px] text-slate-500">
                Preview
              </div>
            </div>
            <div className="mt-1 text-[11px] text-slate-700">{docType}</div>
          </>
        ) : (
          <>
            <UploadCloud className="h-4 w-4 text-slate-400" />
            <div className="mt-1">{docType}</div>
            <div className="text-[10px] text-slate-500">Upload</div>
          </>
        )}
        {docType.toLowerCase().includes("passport") && doc?.expiry && (
          <div className="absolute bottom-1 right-2 text-[10px] text-slate-500">Exp: {doc.expiry}</div>
        )}
      </button>
    );
  };

  return (
    <div className="w-full bg-slate-50/50 px-4 sm:px-6 lg:px-8 xl:px-10 py-4 space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="text-lg font-semibold text-slate-900">Passenger Manifest & Docs</div>
          <div className="text-sm text-slate-600">Who is ready to fly? Track passports and visas quickly.</div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleRequestMissing}
            className="inline-flex items-center gap-2 rounded-lg bg-[#FF6A1A] px-3 py-2 text-sm font-semibold text-white hover:bg-[#FF6A1A]/90"
          >
            <UserPlus className="h-4 w-4" />
            Request Missing Docs
          </button>
          <button
            onClick={handleDownloadAll}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <CloudDownload className="h-4 w-4" />
            Download All
          </button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 md:col-span-4 rounded-2xl border border-slate-200 bg-white shadow-sm p-4 space-y-2">
          <div className="text-sm font-semibold text-slate-800">Passports Collected</div>
          <ProgressBar value={(readiness.passportsCollected / readiness.total) * 100} color="#2563EB" />
          <div className="text-xs text-slate-500">
            {readiness.passportsCollected}/{readiness.total} passengers
          </div>
        </div>
        <div className="col-span-12 md:col-span-4 rounded-2xl border border-slate-200 bg-white shadow-sm p-4 space-y-2">
          <div className="text-sm font-semibold text-slate-800">Visas Approved</div>
          <ProgressBar value={(readiness.visasApproved / readiness.total) * 100} color="#16A34A" />
          <div className="text-xs text-slate-500">
            {readiness.visasApproved}/{readiness.total} passengers
          </div>
        </div>
        <div className="col-span-12 md:col-span-4 rounded-2xl border border-slate-200 bg-white shadow-sm p-4 space-y-2">
          <div className="text-sm font-semibold text-slate-800">Validity Checks</div>
          {readiness.validityWarnings > 0 ? (
            <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
              <AlertTriangle className="h-4 w-4" />
              {readiness.validityWarnings} Passenger has {"<"} 6 months validity!
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-3 py-2 text-sm font-semibold text-green-700">
              <CheckCircle2 className="h-4 w-4" />
              All passports valid {">"} 6 months
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {passengers.map((pax) => {
          const passportOk = pax.documents.some((d) => d.type === "Passport Front" && d.status === "uploaded") &&
            pax.documents.some((d) => d.type === "Passport Back" && d.status === "uploaded");
          const allDocsUploaded = docTypesOrdered
            .filter((t) => !(t === "Visa" && pax.visaStatus === "Not Required"))
            .every((t) => pax.documents.find((d) => d.type === t && d.status === "uploaded"));
          const borderState = allDocsUploaded ? "border-green-300" : "border-slate-200";
          const validityState = passportValidityState(pax.passportDetails?.expiry);
          return (
            <div
              key={pax.id}
              className={clsx(
                "rounded-2xl border bg-white shadow-sm p-4 space-y-3 transition-all hover:shadow-md",
                borderState
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-3">
                  <Avatar name={pax.name} />
                  <div className="space-y-1">
                    <div className="text-sm font-semibold text-slate-900">{pax.name}</div>
                    <div className="text-xs text-slate-500">{pax.type}</div>
                    {validityState && (
                      <div
                        className={clsx(
                          "inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold",
                          validityState === "expired"
                            ? "bg-red-100 text-red-700"
                            : "bg-orange-100 text-orange-800"
                        )}
                      >
                        {validityState === "expired" ? "EXPIRED" : "Expiring Soon"}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={passportOk ? "bg-green-100 text-green-700 border-green-200" : "bg-slate-100 text-slate-700 border-slate-200"}>
                    {passportOk ? "Passport OK" : "Missing"}
                  </Badge>
                  <button className="rounded-full p-2 text-slate-500 hover:bg-slate-100">
                    <Menu className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {docTypesOrdered.map((docType) => renderDocSlot(pax, docType)!)}
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                <div className="text-xs font-semibold text-slate-700">Visa Status:</div>
                <select
                  value={pax.visaStatus}
                  onChange={(e) => handleVisaChange(pax.id, e.target.value as VisaStatus)}
                  className={clsx(
                    "rounded-lg border px-3 py-1.5 text-xs font-semibold",
                    visaColors[pax.visaStatus]
                  )}
                >
                  {visaOrder.map((vs) => (
                    <option key={vs} value={vs}>
                      {vs}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          );
        })}
      </div>

      {uploadModal.open && uploadModal.passenger && uploadModal.docType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setUploadModal({ open: false, passenger: null, docType: null })} />
          <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl p-5 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Upload</div>
                <div className="text-base font-semibold text-slate-900">
                  {uploadModal.docType} for {uploadModal.passenger.name}
                </div>
              </div>
              <button
                onClick={() => setUploadModal({ open: false, passenger: null, docType: null })}
                className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center text-sm text-slate-600">
              <div className="flex flex-col items-center gap-2">
                <FilePlus2 className="h-5 w-5 text-slate-500" />
                <div className="font-semibold text-slate-800">Drop files here or click to browse</div>
                <div className="text-xs text-slate-500">PDF / Image accepted</div>
              </div>
            </div>
            {uploadModal.docType.includes("Passport") && (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Expiry Date</label>
                <input
                  type="date"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
                  onChange={(e) => {
                    const expiry = e.target.value;
                    handleUpload("https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=400&q=60", expiry);
                  }}
                />
              </div>
            )}
            {!uploadModal.docType.includes("Passport") && (
              <button
                onClick={() => handleUpload()}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#FF6A1A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#FF6A1A]/90"
              >
                <Archive className="h-4 w-4" />
                Save Upload
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function daysUntil(dateStr?: string) {
  if (!dateStr) return Infinity;
  const diff = new Date(dateStr).getTime() - Date.now();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

function passportValidityState(expiry?: string) {
  if (!expiry) return null;
  const days = daysUntil(expiry);
  if (days < 0) return "expired";
  if (days < 180) return "soon";
  return null;
}

function upsertDoc(docs: PassengerDoc[], doc: PassengerDoc) {
  const existing = docs.findIndex((d) => d.type === doc.type);
  if (existing >= 0) {
    const next = [...docs];
    next[existing] = doc;
    return next;
  }
  return [...docs, doc];
}

