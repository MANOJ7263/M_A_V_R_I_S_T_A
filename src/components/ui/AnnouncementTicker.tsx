// AnnouncementTicker — CSS-only horizontal marquee strip
// No JS animation library needed; uses the .animate-marquee CSS class from globals.css

const TICKER_ITEMS = [
  "FREE internship programs",
  "30-day task-based learning",
  "MSME Registered organization",
  "Startup India (DPIIT) Recognized",
  "Verifiable completion certificates",
  "All UG streams welcome",
  "Start learning today — completely free",
];

export function AnnouncementTicker() {
  // Duplicate items so the marquee loops seamlessly
  const items = [...TICKER_ITEMS, ...TICKER_ITEMS];

  return (
    <div
      className="bg-teal-700 text-white text-xs font-semibold tracking-wide overflow-hidden"
      style={{ height: "34px", display: "flex", alignItems: "center" }}
      aria-label="Announcement ticker"
      role="marquee"
    >
      <div className="animate-marquee flex items-center gap-0" aria-hidden="false">
        {items.map((item, i) => (
          <span key={i} className="inline-flex items-center gap-2 px-5">
            <span
              className="w-1 h-1 rounded-full bg-teal-300 inline-block flex-shrink-0"
              aria-hidden="true"
            />
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
