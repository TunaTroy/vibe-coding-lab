import { Link } from "react-router-dom";

function CoinIcon() {
  return <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5.5" /><path d="M12 8v8m-2-6h3a2 2 0 0 1 0 4h-3" /></svg>;
}

export default function LeaderboardWidget({ players, loading = false, error = "", onRetry }) {
  const leaders = players.slice(0, 3);
  const current = players.find((player) => player.isCurrentUser);
  const showCurrent = current && !leaders.some((player) => player.rank === current.rank);

  return (
    <section className="league-panel rounded-3xl border border-line px-5 py-6 sm:px-7" aria-labelledby="league-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-accent">Theo số dư Coin chinh phục</p>
          <h2 id="league-title" className="mt-1 font-display text-2xl font-extrabold text-ink">Bảng xếp hạng tổng</h2>
        </div>
        <Link to="/leaderboard" className="inline-flex min-h-11 items-center text-sm font-bold text-accent underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus">Xem bảng xếp hạng →</Link>
      </div>

      {loading && <p className="py-8 text-sm text-muted">Đang tải bảng xếp hạng...</p>}
      {!loading && error && <div role="alert" className="flex flex-wrap items-center gap-3 py-7 text-sm text-muted"><span>{error}</span><button type="button" onClick={onRetry} className="min-h-11 font-bold text-accent underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus">Thử lại</button></div>}
      {!loading && !error && players.length === 0 && <p className="py-8 text-sm text-muted">Chưa có thành tích để xếp hạng.</p>}
      {!loading && !error && players.length > 0 && <div className="mt-5 space-y-2">
        {leaders.map((player) => <div key={player.rank} className={`home-leader-row flex min-h-14 items-center gap-3 rounded-xl border px-3 py-2 sm:px-4 ${player.isCurrentUser ? "border-line bg-selected-soft" : "border-line bg-surface-muted"}`}>
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-black ${player.rank === 1 ? "border-line bg-selected-soft text-night" : "border-line bg-selected-soft text-accent"}`}>{player.rank}</span>
          <span className="min-w-0 flex-1 break-words text-sm font-semibold text-ink">{player.name}{player.isCurrentUser && <span className="ml-2 text-sm font-medium text-accent">Bạn</span>}</span>
          <span className="hidden whitespace-nowrap text-sm text-muted sm:inline">{player.stars} ★</span>
          <span className="flex max-w-[45%] items-center gap-1 break-words text-sm font-bold text-accent" aria-label={`${player.coins} Coin chinh phục`}><CoinIcon /><span className="break-words">{player.coins.toLocaleString("vi-VN")}</span></span>
        </div>)}
        {showCurrent && <div className="home-leader-row flex min-h-12 items-center gap-3 border-t border-line px-3 pt-3 text-sm">
          <span className="w-9 shrink-0 text-center font-bold text-accent">#{current.rank}</span>
          <span className="min-w-0 flex-1 break-words font-semibold text-ink">Bạn · {current.name}</span>
          <span className="hidden text-muted sm:inline">{current.stars} ★</span>
          <span className="flex max-w-[45%] items-center gap-1 break-words font-bold text-accent" aria-label={`${current.coins} Coin chinh phục`}><CoinIcon /><span className="break-words">{current.coins.toLocaleString("vi-VN")}</span></span>
        </div>}
      </div>}
    </section>
  );
}
