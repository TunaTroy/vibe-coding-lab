import { Link } from "react-router-dom";

export default function WarModePage() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="academy-card w-full max-w-lg p-6 text-center">
        <h1 className="font-display text-2xl font-bold text-ink mb-4">⚔️ Chế Độ Chiến</h1>
        <p className="text-muted mb-6">Sân đấu sắp ra mắt. Hãy tiếp tục luyện tập nhé!</p>
        <Link
          to="/home"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-line bg-surface text-ink font-bold hover:brightness-110 transition-all"
        >
          ← Quay lại Trang Chủ
        </Link>
      </div>
    </div>
  );
}
