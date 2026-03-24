"use client";

// Route: /admin/operations/kit-builder

import React, { useEffect, useMemo, useRef, useState } from "react";
import { BadgeCheck, Eye, EyeOff, FileText, GripVertical, Shield, Smartphone, Wand2, X } from "lucide-react";
import clsx from "clsx";
import OperationsLayout from "../components/OperationsLayout";
import { Badge } from "../components/OpsPrimitives";
import { useSubmitTravelKit, useTravelKitItems } from "../operations.queries";
import { getTravelKitPrefs, saveTravelKitPrefs } from "../operations.storage";
import type { TravelKitItem, TravelKitWorkerResult } from "../operations.types";

export default function TravelKitBuilderPage() {
  const { data: travelKitItems = [] } = useTravelKitItems();
  const submitTravelKitMutation = useSubmitTravelKit();
  const [items, setItems] = useState<TravelKitItem[]>([]);
  const [includePricing, setIncludePricing] = useState(false);
  const [showBranding, setShowBranding] = useState(true);
  const [addTips, setAddTips] = useState(true);
  const [selectedId, setSelectedId] = useState<string>("k1");
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const workerRef = useRef<Worker | null>(null);
  const [kitStats, setKitStats] = useState<TravelKitWorkerResult | null>(null);
  const [workerError, setWorkerError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (!travelKitItems.length || items.length) return;
    setItems(travelKitItems);
    setSelectedId((prev) => (travelKitItems.some((item) => item.id === prev) ? prev : travelKitItems[0].id));
  }, [items.length, travelKitItems]);

  useEffect(() => {
    const worker = new Worker(new URL("../workers/travelKit.worker.ts", import.meta.url), { type: "module" });
    workerRef.current = worker;
    worker.onmessage = (event: MessageEvent<TravelKitWorkerResult>) => {
      setKitStats(event.data);
      setIsGenerating(false);
    };
    worker.onerror = () => {
      setWorkerError("Failed to generate travel kit summary.");
      setIsGenerating(false);
    };

    return () => {
      worker.terminate();
      workerRef.current = null;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    getTravelKitPrefs().then((saved) => {
      if (!saved || !isMounted) return;
      setIncludePricing(Boolean(saved.includePricing));
      setShowBranding(Boolean(saved.showBranding));
      setAddTips(Boolean(saved.addTips));
    });
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    saveTravelKitPrefs({ includePricing, showBranding, addTips });
  }, [includePricing, showBranding, addTips]);

  const includedItems = items.filter((i) => i.included);
  const hasMissing = includedItems.some((i) => i.missing);

  const selectedItem = items.find((i) => i.id === selectedId) || items[0];

  const handleToggleInclude = (id: string) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, included: !i.included } : i)));
  };

  const handleDragStart = (id: string) => setDraggingId(id);
  const handleDragEnter = (targetId: string) => {
    if (!draggingId || draggingId === targetId) return;
    setItems((prev) => {
      const next = [...prev];
      const fromIndex = next.findIndex((i) => i.id === draggingId);
      const toIndex = next.findIndex((i) => i.id === targetId);
      if (fromIndex === -1 || toIndex === -1) return prev;
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  };
  const handleDragEnd = () => setDraggingId(null);

  const totalPages = includedItems.length + (addTips ? 1 : 0);

  const handleGenerate = () => {
    if (hasMissing) return;
    setDialogOpen(true);
    setWorkerError(null);
    setIsGenerating(true);
    setKitStats(null);
    const payload = {
      includePricing,
      showBranding,
      addTips,
      items,
    };
    if (workerRef.current) {
      workerRef.current.postMessage(payload);
    } else {
      setWorkerError("Generator unavailable");
      setIsGenerating(false);
    }
  };

  const finalizeSend = async (channel: string) => {
    try {
      await submitTravelKitMutation.mutateAsync({
        includePricing,
        showBranding,
        addTips,
        items,
      });
      console.log("Sending via", channel);
      setDialogOpen(false);
      setSent(true);
      setTimeout(() => setSent(false), 3000);
    } catch (error) {
      console.error("Failed to send travel kit", error);
    }
  };

  const watermark = "PREVIEW MODE";

  const readyMessage = useMemo(() => {
    if (!hasMissing) return "Client-safe mode active. Internal costs hidden.";
    return "Resolve missing sources before generating.";
  }, [hasMissing]);

  const badgeBase = "border px-2.5 py-1 text-[11px] font-semibold";

  return (
    <OperationsLayout>
      <div className="min-h-screen w-full bg-slate-50/50 px-4 sm:px-6 lg:px-8 xl:px-10 py-4 space-y-4">
      <div className="grid grid-cols-12 gap-4">
        {/* Left Builder */}
        <div className="col-span-12 lg:col-span-5 space-y-3">
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-lg font-semibold text-slate-900">Assemble Travel Kit</div>
                <div className="text-xs text-slate-500">Merge itinerary + vouchers into a client-safe pack.</div>
              </div>
              <Badge className={clsx(badgeBase, "bg-blue-50 text-blue-700 border-blue-200")}>
                <Shield className="h-3.5 w-3.5" />
                {readyMessage}
              </Badge>
            </div>

            <div className="grid grid-cols-1 gap-3">
              <ToggleRow
                label="Include Pricing?"
                checked={includePricing}
                onChange={() => setIncludePricing(!includePricing)}
                note="Keep OFF for client-safe delivery."
              />
              <ToggleRow
                label="Show Agency Branding?"
                checked={showBranding}
                onChange={() => setShowBranding(!showBranding)}
                note="Add cover logo & footer."
              />
              <ToggleRow
                label="Add 'Tips & Guide' Page?"
                checked={addTips}
                onChange={() => setAddTips(!addTips)}
                note="Include quick tips & emergency info."
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-4 py-3 flex items-center justify-between">
              <div className="text-sm font-semibold text-slate-900">Pages</div>
              <Badge className={clsx(badgeBase, "bg-slate-100 text-slate-700 border-slate-200")}>
                {includedItems.length} included
              </Badge>
            </div>
            <div className="max-h-[520px] overflow-auto p-2 space-y-2">
              {items.map((item) => {
                const isDragging = draggingId === item.id;
                return (
                  <div
                    key={item.id}
                    draggable
                    onDragStart={() => handleDragStart(item.id)}
                    onDragEnter={() => handleDragEnter(item.id)}
                    onDragEnd={handleDragEnd}
                    onClick={() => setSelectedId(item.id)}
                    className={clsx(
                      "flex items-center justify-between rounded-xl border px-3 py-2 text-sm shadow-sm transition-all cursor-pointer",
                      item.included ? "bg-white" : "bg-slate-50",
                      item.id === selectedId && "border-[#FF6A1A]",
                      isDragging && "shadow-md opacity-80"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <GripVertical className="h-4 w-4 text-slate-400" />
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                        <FileText className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="font-semibold text-slate-900">{item.title}</div>
                        {item.missing && item.included && (
                          <Badge className={clsx(badgeBase, "bg-red-100 text-red-700 border-red-200")}>
                            Missing Source
                          </Badge>
                        )}
                        {!item.included && <div className="text-[11px] text-slate-500">Excluded</div>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleInclude(item.id);
                        }}
                        className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
                      >
                        {item.included ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Preview */}
        <div className="col-span-12 lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold text-slate-900">Live Preview</div>
              <Badge className={clsx(badgeBase, "bg-slate-100 text-slate-700 border-slate-200")}>
                <Wand2 className="h-3.5 w-3.5" />
                PREVIEW MODE
              </Badge>
            </div>
            <div className="w-full rounded-2xl bg-slate-100 px-4 py-6 flex justify-center">
              <div className="relative h-96 w-64 rounded-2xl bg-white shadow-lg overflow-hidden flex items-center justify-center">
                <div className="absolute inset-0 flex items-center justify-center text-4xl font-bold text-slate-100 tracking-widest rotate-[-22deg]">
                  {watermark}
                </div>
                <div className="relative z-10 p-4 text-center space-y-2">
                  <Smartphone className="h-6 w-6 text-slate-500 mx-auto" />
                  <div className="text-sm font-semibold text-slate-900">{selectedItem?.title || "Preview"}</div>
                  <div className="text-xs text-slate-500">Static preview of selected page.</div>
                  <Badge className={clsx(badgeBase, "bg-orange-50 text-orange-800 border-orange-200")}>
                    Client-safe mode
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="text-sm font-semibold text-slate-900">Total Pages: {totalPages}</div>
        <div className="flex flex-wrap items-center gap-2">
          <button className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">
            Preview Full PDF
          </button>
          {sent ? (
            <Badge className={clsx(badgeBase, "bg-green-100 text-green-700 border-green-200")}>
              <BadgeCheck className="h-4 w-4" />
              Sent Successfully!
            </Badge>
          ) : (
            <button
              onClick={handleGenerate}
              disabled={hasMissing}
              className={clsx(
                "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold",
                hasMissing ? "bg-slate-200 text-slate-500 cursor-not-allowed" : "bg-[#FF6A1A] text-white hover:bg-[#FF6A1A]/90"
              )}
            >
              Generate & Send
            </button>
          )}
        </div>
      </div>

      {dialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDialogOpen(false)} />
          <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl p-5 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Dispatch</div>
                <div className="text-base font-semibold text-slate-900">Send Travel Kit</div>
              </div>
              <button onClick={() => setDialogOpen(false)} className="rounded-full p-2 text-slate-500 hover:bg-slate-100">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
              {isGenerating && <div className="font-semibold">Generating travel kit summary…</div>}
              {!isGenerating && kitStats && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span>Total pages</span>
                    <span className="font-semibold">{kitStats.totalPages}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Included sections</span>
                    <span className="font-semibold">{kitStats.includedCount}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Estimated size</span>
                    <span className="font-semibold">{kitStats.estimatedSizeMb} MB</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Generation time</span>
                    <span className="font-semibold">{kitStats.generationTimeMs} ms</span>
                  </div>
                  {kitStats.missingItems.length > 0 && (
                    <div className="text-[11px] text-red-600">
                      Missing sources: {kitStats.missingItems.join(", ")}
                    </div>
                  )}
                </div>
              )}
              {workerError && <div className="text-[11px] text-red-600">{workerError}</div>}
            </div>
            <div className="space-y-2 text-sm text-slate-700">
              <button
                onClick={() => finalizeSend("WhatsApp")}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-left font-semibold hover:bg-slate-50"
                disabled={isGenerating || submitTravelKitMutation.isPending}
              >
                Send via WhatsApp
              </button>
              <button
                onClick={() => finalizeSend("Email")}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-left font-semibold hover:bg-slate-50"
                disabled={isGenerating || submitTravelKitMutation.isPending}
              >
                Send via Email
              </button>
              <button
                onClick={() => finalizeSend("Download")}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-left font-semibold hover:bg-slate-50"
                disabled={isGenerating || submitTravelKitMutation.isPending}
              >
                Download
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </OperationsLayout>
  );
}

const ToggleRow = ({
  label,
  note,
  checked,
  onChange,
}: {
  label: string;
  note?: string;
  checked: boolean;
  onChange: () => void;
}) => (
  <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
    <div>
      <div className="text-sm font-semibold text-slate-900">{label}</div>
      {note && <div className="text-[11px] text-slate-500">{note}</div>}
    </div>
    <button
      onClick={onChange}
      className={clsx("relative inline-flex h-6 w-11 items-center rounded-full transition-colors", checked ? "bg-[#FF6A1A]" : "bg-slate-300")}
    >
      <span
        className={clsx(
          "inline-block h-5 w-5 transform rounded-full bg-white transition-transform",
          checked ? "translate-x-5" : "translate-x-1"
        )}
      />
    </button>
  </div>
);
