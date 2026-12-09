import Watchlist from "@/components/Watchlist";

export default function WatchlistPage() {
  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: "36px 24px 56px" }}>
      <h1 style={{ fontSize: 32, marginBottom: 8 }}>Watchlist</h1>
      <p style={{ fontSize: 16, lineHeight: 1.6, color: "#aab3c2", marginTop: 0 }}>
        Tokens you are tracking. Each entry re-runs its research brief on
        refresh and shows the latest summary; a market quote that deviates
        from the NAV reference by 5% or more is highlighted as a deviation
        alert. The list is stored only in this browser.
      </p>
      <Watchlist />
    </main>
  );
}
