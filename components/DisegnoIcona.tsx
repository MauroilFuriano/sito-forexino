export default function DisegnoIcona({ lato }: { lato: number }) {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#080d10" }}>
      <svg width={lato * 0.62} height={lato * 0.62} viewBox="0 0 24 24" fill="none" stroke="#2ee6c8" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 17l6-6 4 4 8-8" />
        <path d="M15 7h6v6" />
      </svg>
    </div>
  );
}
