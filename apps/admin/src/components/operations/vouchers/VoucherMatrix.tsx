"use client";

// Intended use: inside /operations-new/bookings/[id] Trip Command Center

import React, { useMemo, useState } from "react";
import { BadgeCheck, File as FileIcon, FileImage, FileText, Link2, Paperclip, Trash2, X } from "lucide-react";
import clsx from "clsx";

type FileStatus = "unmapped" | "mapped";
type FileType = "pdf" | "img";

interface UploadedFile {
  id: string;
  name: string;
  type: FileType;
  size: string;
  status: FileStatus;
}

interface ServiceNode {
  id: string;
  title: string;
  type: "Hotel" | "Transport" | "Flight" | "Activity";
  day: number;
}

const MOCK_UPLOADED_FILES: UploadedFile[] = [
  { id: "f1", name: "Hotel_Voucher_Atlantis.pdf", type: "pdf", size: "320KB", status: "unmapped" },
  { id: "f2", name: "Transport_Pickup_Day1.png", type: "img", size: "210KB", status: "unmapped" },
  { id: "f3", name: "Flight_Tickets_SIN-BLR.pdf", type: "pdf", size: "480KB", status: "unmapped" },
];

const MOCK_ITINERARY_TREE = {
  days: [
    {
      day: 1,
      services: [
        { id: "s1", title: "Atlantis Hotel - Check-in", type: "Hotel", day: 1 },
        { id: "s2", title: "Airport ➝ Hotel Transfer", type: "Transport", day: 1 },
      ],
    },
    {
      day: 2,
      services: [
        { id: "s3", title: "City Tour + Lunch", type: "Activity", day: 2 },
        { id: "s4", title: "Hotel ➝ Airport Transfer", type: "Transport", day: 2 },
      ],
    },
  ],
  categories: [
    { type: "Hotel", services: [{ id: "s1", day: 1 }] },
    { type: "Transport", services: [{ id: "s2", day: 1 }, { id: "s4", day: 2 }] },
    { type: "Flight", services: [{ id: "s5", day: 3 }] },
    { type: "Activity", services: [{ id: "s3", day: 2 }] },
  ],
};

const Badge = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <span className={clsx("inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold", className)}>
    {children}
  </span>
);

export default function VoucherMatrix() {
  const [files, setFiles] = useState<UploadedFile[]>(MOCK_UPLOADED_FILES);
  const [view, setView] = useState<"day" | "type">("day");
  const [draggingFileId, setDraggingFileId] = useState<string | null>(null);
  const [hoverTarget, setHoverTarget] = useState<string | null>(null);
  const [mapping, setMapping] = useState<Record<string, string[]>>({});
  const [previewFile, setPreviewFile] = useState<UploadedFile | null>(null);

  const daySuggestion = useMemo(() => {
    if (!draggingFileId) return null;
    const file = files.find((f) => f.id === draggingFileId);
    if (!file) return null;
    const lower = file.name.toLowerCase();
    const hit = MOCK_ITINERARY_TREE.days
      .flatMap((d) => d.services)
      .find((s) => lower.includes(s.title.split(" ")[0].toLowerCase()));
    return hit?.id || null;
  }, [draggingFileId, files]);

  const linkFileToService = (fileId: string, serviceIds: string[]) => {
    setMapping((prev) => {
      const next = { ...prev };
      serviceIds.forEach((sid) => {
        const arr = new Set(next[sid] || []);
        arr.add(fileId);
        next[sid] = Array.from(arr);
      });
      return next;
    });
    setFiles((prev) => prev.map((f) => (f.id === fileId ? { ...f, status: "mapped" } : f)));
  };

  const unlink = (fileId: string, serviceId: string) => {
    setMapping((prev) => {
      const next = { ...prev };
      next[serviceId] = (next[serviceId] || []).filter((id) => id !== fileId);
      return next;
    });
    const stillMappedElsewhere = Object.values(mapping).some((ids) => ids.includes(fileId));
    if (!stillMappedElsewhere) {
      setFiles((prev) => prev.map((f) => (f.id === fileId ? { ...f, status: "unmapped" } : f)));
    }
  };

  const handleDropOnService = (serviceId: string) => {
    if (!draggingFileId) return;
    linkFileToService(draggingFileId, [serviceId]);
    setDraggingFileId(null);
    setHoverTarget(null);
  };

  const handleDropOnCategory = (type: string) => {
    if (!draggingFileId) return;
    const cat = MOCK_ITINERARY_TREE.categories.find((c) => c.type === type);
    if (!cat) return;
    linkFileToService(draggingFileId, cat.services.map((s) => s.id));
    setDraggingFileId(null);
    setHoverTarget(null);
  };

  const renderFileIcon = (file: UploadedFile) =>
    file.type === "pdf" ? <FileText className="h-4 w-4 text-slate-500" /> : <FileImage className="h-4 w-4 text-slate-500" />;

  return (
    <div className="w-full bg-slate-50/50 px-4 sm:px-6 lg:px-8 xl:px-10 py-4">
      <div className="grid grid-cols-12 gap-4">
        {/* Left Panel */}
        <div className="col-span-12 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold text-slate-900">Upload Queue</div>
              <Badge className="bg-slate-100 text-slate-700 border-slate-200">{files.length} files</Badge>
            </div>
            <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 text-center text-sm text-slate-600">
              Drop Vouchers Here
            </div>
            <div className="max-h-[520px] overflow-auto space-y-2">
              {files.length === 0 && (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
                  No files uploaded
                </div>
              )}
              {files.map((file) => (
                <div
                  key={file.id}
                  draggable
                  onDragStart={() => setDraggingFileId(file.id)}
                  onDragEnd={() => {
                    setDraggingFileId(null);
                    setHoverTarget(null);
                  }}
                  onClick={() => setPreviewFile(file)}
                  className={clsx(
                    "flex items-center justify-between rounded-xl border px-3 py-2 text-sm shadow-sm transition-all cursor-pointer",
                    file.status === "mapped"
                      ? "border-green-200 bg-green-50/80 text-green-800"
                      : "border-slate-200 bg-white hover:shadow-md",
                    draggingFileId === file.id && "border-[#FF6A1A] bg-orange-50/60"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                      {renderFileIcon(file)}
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900">{file.name}</div>
                      <div className="text-[11px] text-slate-500">{file.size}</div>
                    </div>
                  </div>
                  <Badge
                    className={clsx(
                      file.status === "mapped"
                        ? "bg-green-100 text-green-700 border-green-200"
                        : "bg-slate-100 text-slate-700 border-slate-200"
                    )}
                  >
                    {file.status === "mapped" ? "Mapped" : "Unmapped"}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div className="col-span-12 lg:col-span-8">
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-sm font-semibold text-slate-900">Map Vouchers to Services</div>
                <div className="text-xs text-slate-500">Drag a file and drop onto a day or category</div>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 p-1">
                <button
                  onClick={() => setView("day")}
                  className={clsx(
                    "rounded-full px-3 py-1.5 text-sm font-semibold",
                    view === "day" ? "bg-[#FF6A1A] text-white" : "text-slate-700 hover:bg-slate-100"
                  )}
                >
                  By Day View
                </button>
                <button
                  onClick={() => setView("type")}
                  className={clsx(
                    "rounded-full px-3 py-1.5 text-sm font-semibold",
                    view === "type" ? "bg-[#FF6A1A] text-white" : "text-slate-700 hover:bg-slate-100"
                  )}
                >
                  By Service Type
                </button>
              </div>
            </div>

            {view === "day" ? (
              <div className="space-y-3">
                {MOCK_ITINERARY_TREE.days.map((day) => (
                  <div key={day.day} className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                    <div className="text-sm font-semibold text-slate-800">Day {day.day}</div>
                    <div className="space-y-2">
                      {day.services.map((svc) => {
                        const isHover = hoverTarget === svc.id || daySuggestion === svc.id;
                        const linkedFiles = mapping[svc.id] || [];
                        return (
                          <div
                            key={svc.id}
                            onDragOver={(e) => {
                              e.preventDefault();
                              setHoverTarget(svc.id);
                            }}
                            onDragLeave={() => setHoverTarget(null)}
                            onDrop={(e) => {
                              e.preventDefault();
                              handleDropOnService(svc.id);
                            }}
                            className={clsx(
                              "flex items-center justify-between rounded-lg border px-3 py-2 text-sm transition-all",
                              isHover ? "border-[#FF6A1A] bg-orange-50/60" : "border-slate-200 bg-white"
                            )}
                          >
                            <div className="flex items-center gap-2">
                              <div className="h-2 w-2 rounded-full bg-slate-400" />
                              <div>
                                <div className="font-semibold text-slate-900">{svc.title}</div>
                                <div className="text-[11px] text-slate-500">Type: {svc.type}</div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {linkedFiles.map((fid) => {
                                const file = files.find((f) => f.id === fid);
                                if (!file) return null;
                                return (
                                  <div
                                    key={fid}
                                    onClick={() => setPreviewFile(file)}
                                    className="flex items-center gap-1 rounded-full bg-green-50 px-2 py-1 text-[11px] font-semibold text-green-700 border border-green-200 cursor-pointer"
                                  >
                                    <Paperclip className="h-3 w-3" />
                                    {file.name}
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        unlink(fid, svc.id);
                                      }}
                                      className="text-slate-500 hover:text-slate-700"
                                    >
                                      <X className="h-3 w-3" />
                                    </button>
                                  </div>
                                );
                              })}
                              {linkedFiles.length === 0 && (
                                <Badge className="bg-slate-100 text-slate-700 border-slate-200">Drop file</Badge>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {MOCK_ITINERARY_TREE.categories.map((cat) => {
                  const catServices = cat.services.map((cs) =>
                    MOCK_ITINERARY_TREE.days.flatMap((d) => d.services).find((s) => s.id === cs.id)
                  ).filter(Boolean) as ServiceNode[];
                  const isHover = hoverTarget === cat.type;
                  return (
                    <div key={cat.type} className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="text-sm font-semibold text-slate-800">
                          {cat.type} ({cat.services.length} services)
                        </div>
                        <div
                          onDragOver={(e) => {
                            e.preventDefault();
                            setHoverTarget(cat.type);
                          }}
                          onDragLeave={() => setHoverTarget(null)}
                          onDrop={(e) => {
                            e.preventDefault();
                            handleDropOnCategory(cat.type);
                          }}
                          className={clsx(
                            "rounded-full border px-3 py-1.5 text-xs font-semibold cursor-pointer",
                            isHover ? "border-[#FF6A1A] bg-orange-50/60 text-[#FF6A1A]" : "border-slate-300 bg-white text-slate-700"
                          )}
                        >
                          Apply Voucher to All {cat.type}
                        </div>
                      </div>
                      <div className="space-y-2">
                        {catServices.map((svc) => {
                          const linkedFiles = mapping[svc.id] || [];
                          return (
                            <div key={svc.id} className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">
                              <div>
                                <div className="font-semibold text-slate-900">{svc.title}</div>
                                <div className="text-[11px] text-slate-500">Day {svc.day}</div>
                              </div>
                              <div className="flex items-center gap-2">
                                {linkedFiles.map((fid) => {
                                  const file = files.find((f) => f.id === fid);
                                  if (!file) return null;
                                  return (
                                    <div
                                      key={fid}
                                      onClick={() => setPreviewFile(file)}
                                      className="flex items-center gap-1 rounded-full bg-green-50 px-2 py-1 text-[11px] font-semibold text-green-700 border border-green-200 cursor-pointer"
                                    >
                                      <Paperclip className="h-3 w-3" />
                                      {file.name}
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          unlink(fid, svc.id);
                                        }}
                                        className="text-slate-500 hover:text-slate-700"
                                      >
                                        <X className="h-3 w-3" />
                                      </button>
                                    </div>
                                  );
                                })}
                                {linkedFiles.length === 0 && (
                                  <Badge className="bg-slate-100 text-slate-700 border-slate-200">Unmapped</Badge>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {previewFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setPreviewFile(null)} />
          <div className="relative w-full max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-2xl p-5 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Preview</div>
                <div className="text-base font-semibold text-slate-900">{previewFile.name}</div>
                <div className="text-xs text-slate-500">{previewFile.size}</div>
              </div>
              <button
                onClick={() => setPreviewFile(null)}
                className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="h-64 w-full rounded-xl bg-slate-100 flex items-center justify-center text-sm text-slate-500">
              {previewFile.type === "pdf" ? "PDF Preview" : "Image Preview"}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

