import Card from "../ui/Card";

/* ============================================================
   RankingPanel — bảng xếp hạng tổng trên HomePage.
   ============================================================ */

export default function RankingPanel({ players }) {
  return (
    <Card className="p-4">
      <h3 className="text-sm font-bold text-accent mb-4 flex items-center gap-2">
        🏆 Bảng Xếp Hạng Tổng
      </h3>

      <div className="space-y-2">
        {players.map((player) => (
          <div
            key={player.rank}
            className={`flex items-center gap-3 p-3 rounded-xl border transition-all duration-200 ${
              player.isCurrentUser
                ? "bg-selected-soft border-selected "
                : "bg-surface-muted border-line hover:border-line "
            }`}
          >
            <div
              className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center font-bold text-sm ${
                player.rank <= 3
                  ? "bg-gold text-pitch"
                  : "bg-surface-muted text-ink"
              }`}
            >
              {player.rank}
            </div>
            <div className="flex-1 min-w-0">
              <p className={`font-bold text-sm break-words ${player.isCurrentUser ? "text-accent" : "text-ink"}`}>
                {player.name}
              </p>
              <p className="font-sans text-sm text-muted">
                ⭐ {player.stars} · 💰 {player.coins.toLocaleString("vi-VN")}
              </p>
            </div>
            {player.isCurrentUser && (
              <span className="shrink-0 font-sans text-sm font-bold text-accent border border-line rounded px-1.5 py-0.5">
                Bạn
              </span>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}
