import Watchlist from "@/components/Watchlist";
import { COLOR } from "@/lib/theme";

export default function WatchlistPage() {
  return (
    <main style={{ maxWidth: 1080, margin: "0 auto", padding: "40px 24px 64px" }}>
      <h1 style={{ fontSize: 32, lineHeight: "38px", fontWeight: 600, margin: "0 0 10px" }}>
        Watchlist
      </h1>
      <p style={{ fontSize: 16, lineHeight: 1.6, color: COLOR.secondary, marginTop: 0, maxWidth: 760 }}>
        Tokens you are tracking. Each entry re-runs its research brief on
        refresh and shows the latest summary; a market quote that deviates
        from the NAV reference by 5% or more is highlighted as a deviation
        alert. The list is stored only in this browser.
      </p>
      <div style={{ marginTop: 28 }}>
        <Watchlist />
      </div>
    </main>
  );
}
