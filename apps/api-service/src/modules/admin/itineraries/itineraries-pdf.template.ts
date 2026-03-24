export function buildItineraryPdfHtml(itinerary: any): string {
  const summary = itinerary.summary || {};
  const days = Array.isArray(itinerary.days) ? itinerary.days : [];

  const css = `
    :root {
      --tv-font-sans: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      --tv-color-bg: #ffffff;
      --tv-color-fg: #111827;
      --tv-color-muted: #6b7280;
      --tv-color-border: #e5e7eb;
      --tv-color-primary: #ff6b00;
      --tv-color-primary-hover: #ea580c;
    }

    body {
      font-family: var(--tv-font-sans);
      margin: 0;
      padding: 40px;
      color: var(--tv-color-fg);
      background: var(--tv-color-bg);
      line-height: 1.6;
    }

    .header {
      text-align: center;
      border-bottom: 2px solid var(--tv-color-primary);
      padding-bottom: 20px;
      margin-bottom: 30px;
    }

    h1 {
      font-size: 28px;
      margin: 0;
      color: var(--tv-color-primary);
      font-weight: 700;
    }

    .itinerary-info {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-bottom: 30px;
      padding: 20px;
      background: #f8f9fa;
      border-radius: 12px;
      border: 1px solid var(--tv-color-border);
    }

    .info-item {
      margin-bottom: 10px;
    }

    .label {
      font-weight: 600;
      color: var(--tv-color-muted);
      font-size: 14px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .value {
      font-size: 16px;
      color: var(--tv-color-fg);
      margin-top: 4px;
    }

    h2 {
      font-size: 22px;
      margin-top: 40px;
      margin-bottom: 20px;
      color: var(--tv-color-primary);
      border-bottom: 1px solid var(--tv-color-border);
      padding-bottom: 10px;
    }

    .summary-section {
      margin-bottom: 30px;
    }

    .summary-item {
      margin-bottom: 15px;
      padding: 15px;
      background: #f8f9fa;
      border-radius: 8px;
      border-left: 4px solid var(--tv-color-primary);
    }

    .costs-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 20px;
    }

    .costs-table th,
    .costs-table td {
      border: 1px solid var(--tv-color-border);
      padding: 12px;
      text-align: left;
    }

    .costs-table th {
      background: var(--tv-color-primary);
      color: white;
      font-weight: 600;
    }

    .days-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 20px;
    }

    .days-table th,
    .days-table td {
      border: 1px solid var(--tv-color-border);
      padding: 12px;
      text-align: left;
    }

    .days-table th {
      background: var(--tv-color-primary);
      color: white;
      font-weight: 600;
    }

    .days-table tr:nth-child(even) {
      background: #f8f9fa;
    }

    .no-data {
      text-align: center;
      color: var(--tv-color-muted);
      font-style: italic;
      padding: 20px;
    }
  `;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Itinerary ${itinerary.id}</title>
<style>${css}</style>
</head>
<body>
  <div class="header">
    <h1>Itinerary: ${itinerary.title || itinerary.id}</h1>
  </div>

  <div class="itinerary-info">
    <div class="info-item">
      <div class="label">Destination</div>
      <div class="value">${itinerary.destination || 'N/A'}</div>
    </div>
    <div class="info-item">
      <div class="label">Dates</div>
      <div class="value">${new Date(itinerary.startDate).toLocaleDateString()} - ${new Date(itinerary.endDate).toLocaleDateString()}</div>
    </div>
    <div class="info-item">
      <div class="label">Passengers</div>
      <div class="value">${itinerary.numberOfPax ?? 'N/A'}</div>
    </div>
    <div class="info-item">
      <div class="label">Customer</div>
      <div class="value">${itinerary.customerName || ''} ${itinerary.customerEmail ? `(${itinerary.customerEmail})` : ''}</div>
    </div>
  </div>

  <h2>Summary</h2>
  <div class="summary-section">
    ${summary.destinationNotes ? `<div class="summary-item"><strong>Destination Notes:</strong> ${summary.destinationNotes}</div>` : ''}
    ${summary.sightseeing ? `<div class="summary-item"><strong>Sightseeing:</strong> ${summary.sightseeing}</div>` : ''}
    ${summary.flightDetails ? `<div class="summary-item"><strong>Flights:</strong> ${summary.flightDetails}</div>` : ''}
    ${summary.hotelOptions ? `<div class="summary-item"><strong>Hotels:</strong> ${summary.hotelOptions}</div>` : ''}
    ${summary.transfers ? `<div class="summary-item"><strong>Transfers:</strong> ${summary.transfers}</div>` : ''}
    ${summary.inclusions ? `<div class="summary-item"><strong>Inclusions:</strong> ${summary.inclusions}</div>` : ''}
    ${summary.exclusions ? `<div class="summary-item"><strong>Exclusions:</strong> ${summary.exclusions}</div>` : ''}
    ${summary.otherNotes ? `<div class="summary-item"><strong>Other Notes:</strong> ${summary.otherNotes}</div>` : ''}
  </div>

  <h2>Costs</h2>
  <table class="costs-table">
    <tbody>
      <tr><th>Base Cost</th><td>${summary.baseCost ?? 0}</td></tr>
      <tr><th>Taxes</th><td>${summary.taxes ?? 0}</td></tr>
      <tr><th>Service Fees</th><td>${summary.serviceFees ?? 0}</td></tr>
      <tr><th>Markup</th><td>${summary.markup ?? 0}</td></tr>
      <tr><th>Currency</th><td>${summary.costCurrency || itinerary.currency || 'USD'}</td></tr>
    </tbody>
  </table>

  <h2>Day Plan</h2>
  ${days.length > 0 ? `<table class="days-table"><thead><tr><th>Day</th><th>Date</th><th>Title</th><th>Description</th></tr></thead><tbody>${days
      .map((day: any) => `<tr><td>${day.dayNumber}</td><td>${day.date ? new Date(day.date).toLocaleDateString() : 'N/A'}</td><td>${day.title || ''}</td><td>${day.description || ''}</td></tr>`)
      .join('')}</tbody></table>` : '<div class="no-data">No days available</div>'}

</body>
</html>`;
}