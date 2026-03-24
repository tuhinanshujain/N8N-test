import React, { useMemo, useState } from "react";
import { Icons } from "../../Icons";
import type { ServiceItem } from "../../../types";

interface DayPlan {
  id: string;
  dayNumber: number;
  date: string;
  title: string;
  services: ServiceItem[];
}

interface ItineraryShape {
  id: string;
  name: string;
  destinations: string[];
  pax: { adults: number; children: number };
  days: DayPlan[];
}

type ExportMode = "whatsapp" | "email" | "html" | "json";

const cardClass = "bg-white rounded-2xl border border-gray-200 shadow-sm";

export interface ItineraryExportBuilderProps {
  open: boolean;
  onClose: () => void;
  itinerary: ItineraryShape | null;
}

const buildDurationLabel = (days: number) => `${days}D / ${Math.max(days - 1, 0)}N`;

const buildWhatsAppMessage = (
  itinerary: ItineraryShape,
  opts: {
    includeCosts: boolean;
    includeDays: boolean;
    includeInclusions: boolean;
    includeTerms: boolean;
    lineStyle: "compact" | "detailed";
    emojis: boolean;
    greetingOn: boolean;
    greeting: string;
    signatureOn: boolean;
    signature: string;
  }
) => {
  const e = (icon: string) => (opts.emojis ? `${icon} ` : "");
  const lines: string[] = [];
  if (opts.greetingOn && opts.greeting) lines.push(opts.greeting);
  lines.push(`${itinerary.name} – ${itinerary.destinations.join(", ")}`);
  lines.push(`Duration: ${buildDurationLabel(itinerary.days.length)} | Pax: ${itinerary.pax.adults}A ${itinerary.pax.children}C`);
  if (opts.includeDays) {
    itinerary.days.forEach((d) => {
      lines.push(`\nDay ${d.dayNumber}: ${d.title}`);
      d.services.forEach((s) => {
        const bullet = opts.lineStyle === "compact" ? "-" : "•";
        const icon =
          s.type === "hotel"
            ? e("🏨")
            : s.type === "flight"
            ? e("✈️")
            : s.type === "transfer"
            ? e("🚗")
            : s.type === "meal"
            ? e("🍽️")
            : e("📍");
        lines.push(`${bullet} ${icon}${s.title}${s.time ? ` (${s.time})` : ""}`);
      });
    });
  }
  if (opts.includeCosts) lines.push("\nCosts: (not included in mock preview)");
  if (opts.includeInclusions) lines.push("Inclusions: Hotels, transfers, activities (edit as needed)");
  if (opts.includeTerms) lines.push("T&C: Subject to availability.");
  if (opts.signatureOn && opts.signature) lines.push(`\n${opts.signature}`);
  return lines.join("\n");
};

const buildEmailBody = (
  itinerary: ItineraryShape,
  opts: {
    subject: string;
    preHeader: string;
    layout: "simple" | "card" | "branded";
    includeBranding: boolean;
    ctaText: string;
    includeCosts: boolean;
    includeDays: boolean;
    includeInclusions: boolean;
    includeTerms: boolean;
  }
) => {
  return {
    subject: opts.subject || `Your ${itinerary.destinations.join(", ")} itinerary – ${itinerary.name}`,
    html: `
      <div style="font-family: Inter, Arial, sans-serif; color: #1f2937; background: #f8fafc; padding: 20px;">
        ${opts.preHeader ? `<div style="display:none;">${opts.preHeader}</div>` : ""}
        <div style="max-width:700px; margin:0 auto; background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:20px;">
          ${opts.includeBranding ? `<div style="margin-bottom:12px;font-weight:700;color:#f97316;">Travnet · Branded</div>` : ""}
          <h2 style="margin:0 0 4px;">${itinerary.name}</h2>
          <p style="margin:0 0 12px; color:#6b7280;">${itinerary.destinations.join(", ")} · ${buildDurationLabel(itinerary.days.length)}</p>
          <p style="margin:0 0 16px;">Attached below is your travel plan summary.</p>
          ${
            opts.includeDays
              ? `<div style="margin:12px 0 16px;">
                  <h3 style="margin:0 0 8px;">Day-wise itinerary</h3>
                  ${itinerary.days
                    .map(
                      (d) =>
                        `<div style="margin-bottom:8px;">
                          <strong>Day ${d.dayNumber}: ${d.title}</strong><br/>
                          ${d.services
                            .map((s) => `<span style="color:#6b7280;">• ${s.title}${s.time ? ` (${s.time})` : ""}</span><br/>`)
                            .join("")}
                        </div>`
                    )
                    .join("")}
                </div>`
              : ""
          }
          ${
            opts.includeCosts
              ? `<div style="margin:12px 0;"><h3 style="margin:0 0 6px;">Costing</h3><p style="margin:0;color:#6b7280;">(Costs omitted in mock preview)</p></div>`
              : ""
          }
          ${
            opts.includeInclusions
              ? `<div style="margin:12px 0;"><h3 style="margin:0 0 6px;">Inclusions</h3><p style="margin:0;color:#6b7280;">Hotels, transfers, activities (edit as needed).</p></div>`
              : ""
          }
          ${
            opts.includeTerms
              ? `<div style="margin:12px 0;"><h3 style="margin:0 0 6px;">Terms</h3><p style="margin:0;color:#6b7280;">Subject to availability.</p></div>`
              : ""
          }
          <div style="margin-top:16px;">
            <a href="#" style="display:inline-block;padding:10px 16px; background:#f97316; color:#fff; border-radius:10px; text-decoration:none;">${opts.ctaText || "Approve itinerary"}</a>
          </div>
        </div>
      </div>
    `
  };
};

const buildHtmlExport = (itinerary: ItineraryShape, opts: { layout: string; theme: string; hero: boolean; contact: boolean }) => {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>${itinerary.name}</title>
</head>
<body style="font-family: Inter, Arial, sans-serif; background: ${opts.theme === "dark" ? "#0f172a" : "#f8fafc"}; color: ${
    opts.theme === "dark" ? "#e5e7eb" : "#1f2937"
  };">
  <div style="max-width:900px; margin:0 auto; background:${opts.theme === "dark" ? "#111827" : "#fff"}; padding:24px; border-radius:16px;">
    ${opts.hero ? `<div style="height:200px; border-radius:12px; background:#fed7aa; margin-bottom:16px;"></div>` : ""}
    <h1 style="margin:0 0 6px;">${itinerary.name}</h1>
    <p style="margin:0 0 12px;">${itinerary.destinations.join(", ")} · ${buildDurationLabel(itinerary.days.length)}</p>
    ${itinerary.days
      .map(
        (d) =>
          `<div style="margin-bottom:12px;">
            <h3 style="margin:0 0 4px;">Day ${d.dayNumber} – ${d.title}</h3>
            <p style="margin:0; color:${opts.theme === "dark" ? "#9ca3af" : "#6b7280"};">${d.services
            .map((s) => `• ${s.title}`)
            .join("<br/>")}</p>
          </div>`
      )
      .join("")}
    ${opts.contact ? `<div style="margin-top:16px; color:${opts.theme === "dark" ? "#9ca3af" : "#6b7280"};">Agency contact block here.</div>` : ""}
  </div>
</body>
</html>`;
};

const buildJsonExport = (itinerary: ItineraryShape, opts: { includeMeta: boolean; includeDays: boolean; includeCost: boolean; includeContacts: boolean; version: string }) => {
  const json: any = {};
  if (opts.includeMeta) {
    json.meta = {
      id: itinerary.id,
      title: itinerary.name,
      destinationSummary: itinerary.destinations.join(", "),
      duration: buildDurationLabel(itinerary.days.length),
      pax: itinerary.pax,
      version: opts.version || "v1"
    };
  }
  if (opts.includeDays) {
    json.days = itinerary.days.map((d) => ({
      index: d.dayNumber,
      title: d.title,
      date: d.date,
      services: d.services.map((s) => ({
        type: s.type,
        title: s.title,
        description: s.description,
        time: s.time,
        location: s.location
      }))
    }));
  }
  if (opts.includeCost) {
    json.cost = {
      totalForAllPax: 0,
      perPax: 0,
      perAdult: 0,
      perChild: 0
    };
  }
  if (opts.includeContacts) {
    json.contacts = {
      agencyName: "Travnet",
      agentName: "Account Manager",
      phone: "+1 555-0100",
      email: "contact@travnet.com"
    };
  }
  return json;
};

export const ItineraryExportBuilder: React.FC<ItineraryExportBuilderProps> = ({ open, onClose, itinerary }) => {
  const [exportMode, setExportMode] = useState<ExportMode>("whatsapp");
  const [packageTitle, setPackageTitle] = useState(itinerary?.name || "");
  const [destinationSummary, setDestinationSummary] = useState(itinerary ? itinerary.destinations.join(", ") : "");
  const [paxSummary, setPaxSummary] = useState(
    itinerary ? `${itinerary.pax.adults} Adults${itinerary.pax.children ? `, ${itinerary.pax.children} Children` : ""}` : ""
  );
  const [includeCosts, setIncludeCosts] = useState(true);
  const [includeDays, setIncludeDays] = useState(true);
  const [includeInclusions, setIncludeInclusions] = useState(true);
  const [includeTerms, setIncludeTerms] = useState(true);

  // WhatsApp specific
  const [waLineStyle, setWaLineStyle] = useState<"compact" | "detailed">("compact");
  const [waEmojis, setWaEmojis] = useState(true);
  const [waGreetingOn, setWaGreetingOn] = useState(true);
  const [waSignatureOn, setWaSignatureOn] = useState(true);
  const [waGreeting, setWaGreeting] = useState("Hi {ClientName}, here is your trip plan:");
  const [waSignature, setWaSignature] = useState("Regards,\nTeam {AgencyName}");

  // Email
  const [emailSubject, setEmailSubject] = useState(`Your ${destinationSummary} itinerary – ${packageTitle}`);
  const [emailPreHeader, setEmailPreHeader] = useState("");
  const [emailLayout, setEmailLayout] = useState<"simple" | "card" | "branded">("card");
  const [emailBranding, setEmailBranding] = useState(true);
  const [emailCta, setEmailCta] = useState("Approve itinerary");

  // HTML
  const [htmlLayout, setHtmlLayout] = useState("one-page");
  const [htmlTheme, setHtmlTheme] = useState("light");
  const [htmlHero, setHtmlHero] = useState(true);
  const [htmlContact, setHtmlContact] = useState(true);

  // JSON
  const [jsonMeta, setJsonMeta] = useState(true);
  const [jsonDays, setJsonDays] = useState(true);
  const [jsonCost, setJsonCost] = useState(true);
  const [jsonContacts, setJsonContacts] = useState(true);
  const [jsonVersion, setJsonVersion] = useState("v1");

  const whatsappMessage = useMemo(() => {
    if (!itinerary) return "";
    return buildWhatsAppMessage(itinerary, {
      includeCosts,
      includeDays,
      includeInclusions,
      includeTerms,
      lineStyle: waLineStyle,
      emojis: waEmojis,
      greetingOn: waGreetingOn,
      greeting: waGreeting,
      signatureOn: waSignatureOn,
      signature: waSignature
    });
  }, [itinerary, includeCosts, includeDays, includeInclusions, includeTerms, waLineStyle, waEmojis, waGreetingOn, waGreeting, waSignatureOn, waSignature]);

  const emailBody = useMemo(() => {
    if (!itinerary) return { subject: "", html: "" };
    return buildEmailBody(itinerary, {
      subject: emailSubject,
      preHeader: emailPreHeader,
      layout: emailLayout,
      includeBranding: emailBranding,
      ctaText: emailCta,
      includeCosts,
      includeDays,
      includeInclusions,
      includeTerms
    });
  }, [itinerary, emailSubject, emailPreHeader, emailLayout, emailBranding, emailCta, includeCosts, includeDays, includeInclusions, includeTerms]);

  const htmlExport = useMemo(() => {
    if (!itinerary) return "";
    return buildHtmlExport(itinerary, { layout: htmlLayout, theme: htmlTheme, hero: htmlHero, contact: htmlContact });
  }, [itinerary, htmlLayout, htmlTheme, htmlHero, htmlContact]);

  const jsonExport = useMemo(() => {
    if (!itinerary) return {};
    return buildJsonExport(itinerary, { includeMeta: jsonMeta, includeDays: jsonDays, includeCost: jsonCost, includeContacts: jsonContacts, version: jsonVersion });
  }, [itinerary, jsonMeta, jsonDays, jsonCost, jsonContacts, jsonVersion]);

  const handleCopy = (text: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text);
    } else {
      window.prompt("Copy this text", text);
    }
  };

  if (!open || !itinerary) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/30" onClick={onClose} />
      <div className="w-full max-w-5xl bg-white h-full shadow-2xl p-5 overflow-y-auto">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div>
            <p className="text-xs text-gray-500 uppercase font-semibold">Export & Share</p>
            <p className="text-lg font-bold text-gray-900">Configure export formats</p>
            <p className="text-xs text-gray-500">WhatsApp, email, HTML and JSON (preview only)</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg bg-gray-100 text-gray-500 hover:bg-gray-200">
            <Icons.Close size={16} />
          </button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[360px_1fr] gap-4">
          {/* Settings */}
          <div className="space-y-4">
            <div className={`${cardClass} p-3 flex items-center gap-2`}>
              {(["whatsapp", "email", "html", "json"] as ExportMode[]).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setExportMode(mode)}
                  className={`px-3 py-2 rounded-lg text-sm font-semibold border transition ${
                    exportMode === mode ? "bg-orange-50 text-primary-700 border-orange-200" : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  {mode === "whatsapp" ? "WhatsApp" : mode === "email" ? "Email" : mode === "html" ? "HTML" : "JSON"}
                </button>
              ))}
            </div>

            <div className={`${cardClass} p-4 space-y-3`}>
              <p className="text-sm font-semibold text-gray-900">General</p>
              <div className="space-y-1">
                <label className="text-xs text-gray-600 font-semibold">Package Title</label>
                <input
                  value={packageTitle}
                  onChange={(e) => setPackageTitle(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-gray-600 font-semibold">Destination summary</label>
                <input
                  value={destinationSummary}
                  onChange={(e) => setDestinationSummary(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-gray-600 font-semibold">Pax summary</label>
                <input
                  value={paxSummary}
                  onChange={(e) => setPaxSummary(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                />
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm text-gray-700">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={includeCosts} onChange={() => setIncludeCosts((v) => !v)} className="text-primary-500" /> Include costs
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={includeDays} onChange={() => setIncludeDays((v) => !v)} className="text-primary-500" /> Include day-wise
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={includeInclusions} onChange={() => setIncludeInclusions((v) => !v)} className="text-primary-500" /> Include inclusions
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={includeTerms} onChange={() => setIncludeTerms((v) => !v)} className="text-primary-500" /> Include T&C
                </label>
              </div>
            </div>

            {exportMode === "whatsapp" && (
              <div className={`${cardClass} p-4 space-y-3`}>
                <p className="text-sm font-semibold text-gray-900">WhatsApp Format</p>
                <div className="space-y-1">
                  <label className="text-xs text-gray-600 font-semibold">Line style</label>
                  <select
                    value={waLineStyle}
                    onChange={(e) => setWaLineStyle(e.target.value as any)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                  >
                    <option value="compact">Compact</option>
                    <option value="detailed">Detailed</option>
                  </select>
                </div>
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input type="checkbox" checked={waEmojis} onChange={() => setWaEmojis((v) => !v)} className="text-primary-500" />
                  Include emojis
                </label>
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input type="checkbox" checked={waGreetingOn} onChange={() => setWaGreetingOn((v) => !v)} className="text-primary-500" />
                  Add greeting
                </label>
                {waGreetingOn && (
                  <textarea
                    value={waGreeting}
                    onChange={(e) => setWaGreeting(e.target.value)}
                    rows={2}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                  />
                )}
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input type="checkbox" checked={waSignatureOn} onChange={() => setWaSignatureOn((v) => !v)} className="text-primary-500" />
                  Add signature
                </label>
                {waSignatureOn && (
                  <textarea
                    value={waSignature}
                    onChange={(e) => setWaSignature(e.target.value)}
                    rows={2}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                  />
                )}
                <p className="text-[11px] text-gray-500">Use placeholders like {"{ClientName}"} and {"{AgencyName}"} in your greeting/signature.</p>
              </div>
            )}

            {exportMode === "email" && (
              <div className={`${cardClass} p-4 space-y-3`}>
                <p className="text-sm font-semibold text-gray-900">Email Template</p>
                <div className="space-y-1">
                  <label className="text-xs text-gray-600 font-semibold">Subject</label>
                  <input
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-gray-600 font-semibold">Pre-header</label>
                  <input
                    value={emailPreHeader}
                    onChange={(e) => setEmailPreHeader(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-gray-600 font-semibold">Layout</label>
                  <select
                    value={emailLayout}
                    onChange={(e) => setEmailLayout(e.target.value as any)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                  >
                    <option value="simple">Simple text</option>
                    <option value="card">Card-based</option>
                    <option value="branded">Branded</option>
                  </select>
                </div>
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input type="checkbox" checked={emailBranding} onChange={() => setEmailBranding((v) => !v)} className="text-primary-500" />
                  Include agency branding
                </label>
                <div className="space-y-1">
                  <label className="text-xs text-gray-600 font-semibold">CTA button</label>
                  <input
                    value={emailCta}
                    onChange={(e) => setEmailCta(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                  />
                </div>
              </div>
            )}

            {exportMode === "html" && (
              <div className={`${cardClass} p-4 space-y-3`}>
                <p className="text-sm font-semibold text-gray-900">HTML Preview</p>
                <div className="space-y-1">
                  <label className="text-xs text-gray-600 font-semibold">Layout style</label>
                  <select
                    value={htmlLayout}
                    onChange={(e) => setHtmlLayout(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                  >
                    <option value="one-page">One-page scroll</option>
                    <option value="tabbed">Tabbed (Overview / Days / Costing)</option>
                    <option value="minimal">Minimal</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-gray-600 font-semibold">Theme</label>
                  <select
                    value={htmlTheme}
                    onChange={(e) => setHtmlTheme(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                  >
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                    <option value="brand">Brand</option>
                  </select>
                </div>
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input type="checkbox" checked={htmlHero} onChange={() => setHtmlHero((v) => !v)} className="text-primary-500" />
                  Include hero image
                </label>
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input type="checkbox" checked={htmlContact} onChange={() => setHtmlContact((v) => !v)} className="text-primary-500" />
                  Show contact block
                </label>
              </div>
            )}

            {exportMode === "json" && (
              <div className={`${cardClass} p-4 space-y-3`}>
                <p className="text-sm font-semibold text-gray-900">JSON Structure</p>
                <div className="grid grid-cols-2 gap-2 text-sm text-gray-700">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={jsonMeta} onChange={() => setJsonMeta((v) => !v)} className="text-primary-500" /> meta
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={jsonDays} onChange={() => setJsonDays((v) => !v)} className="text-primary-500" /> days
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={jsonCost} onChange={() => setJsonCost((v) => !v)} className="text-primary-500" /> cost
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={jsonContacts} onChange={() => setJsonContacts((v) => !v)} className="text-primary-500" /> contacts
                  </label>
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-gray-600 font-semibold">Version</label>
                  <input
                    value={jsonVersion}
                    onChange={(e) => setJsonVersion(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Preview */}
          <div className="space-y-4">
            <div className={`${cardClass} p-4`}>
              <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
                <div>
                  <p className="text-sm font-semibold text-gray-900">Preview</p>
                  <p className="text-xs text-gray-500 capitalize">{exportMode} format</p>
                </div>
                {exportMode === "whatsapp" && (
                  <button
                    onClick={() => handleCopy(whatsappMessage)}
                    className="px-3 py-1.5 bg-white border border-gray-200 text-gray-700 rounded-lg text-xs font-semibold hover:bg-gray-50"
                  >
                    Copy message
                  </button>
                )}
                {exportMode === "email" && (
                  <button
                    onClick={() => handleCopy(emailBody.html)}
                    className="px-3 py-1.5 bg-white border border-gray-200 text-gray-700 rounded-lg text-xs font-semibold hover:bg-gray-50"
                  >
                    Copy HTML body
                  </button>
                )}
                {exportMode === "html" && (
                  <button
                    onClick={() => handleCopy(htmlExport)}
                    className="px-3 py-1.5 bg-white border border-gray-200 text-gray-700 rounded-lg text-xs font-semibold hover:bg-gray-50"
                  >
                    Copy HTML
                  </button>
                )}
                {exportMode === "json" && (
                  <button
                    onClick={() => handleCopy(JSON.stringify(jsonExport, null, 2))}
                    className="px-3 py-1.5 bg-white border border-gray-200 text-gray-700 rounded-lg text-xs font-semibold hover:bg-gray-50"
                  >
                    Copy JSON
                  </button>
                )}
              </div>

              {exportMode === "whatsapp" && (
                <pre className="whitespace-pre-wrap text-sm bg-gray-50 border border-gray-200 rounded-lg p-3 font-mono text-gray-800 max-h-[500px] overflow-y-auto">
                  {whatsappMessage}
                </pre>
              )}

              {exportMode === "email" && (
                <div className="space-y-3 max-h-[520px] overflow-y-auto">
                  <div className="p-3 bg-orange-50 border border-orange-100 rounded-lg text-sm text-gray-800">
                    Subject: {emailBody.subject}
                  </div>
                  <div className="border border-gray-200 rounded-lg overflow-hidden">
                    <div className="bg-gray-50 px-3 py-2 text-xs text-gray-500">HTML Preview</div>
                    <div className="p-3" dangerouslySetInnerHTML={{ __html: emailBody.html }} />
                  </div>
                </div>
              )}

              {exportMode === "html" && (
                <div className="space-y-3 max-h-[520px] overflow-y-auto">
                  <div className="border border-gray-200 rounded-lg overflow-hidden">
                    <div className="bg-gray-50 px-3 py-2 text-xs text-gray-500">HTML Render (mock)</div>
                    <iframe
                      title="html-preview"
                      style={{ border: "0", width: "100%", minHeight: "400px" }}
                      srcDoc={htmlExport}
                    />
                  </div>
                  <pre className="whitespace-pre-wrap text-xs bg-gray-50 border border-gray-200 rounded-lg p-3 font-mono text-gray-700 max-h-[240px] overflow-y-auto">
                    {htmlExport}
                  </pre>
                </div>
              )}

              {exportMode === "json" && (
                <pre className="whitespace-pre-wrap text-xs bg-gray-50 border border-gray-200 rounded-lg p-3 font-mono text-gray-800 max-h-[520px] overflow-y-auto">
                  {JSON.stringify(jsonExport, null, 2)}
                </pre>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

