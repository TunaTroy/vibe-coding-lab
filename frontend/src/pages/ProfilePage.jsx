import { Link } from "react-router-dom";

export default function ProfilePage() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="academy-card w-full max-w-lg p-6 text-center">
        <h1 className="font-display text-2xl font-bold text-ink mb-4">👤 Nhân Vật</h1>
        <p className="text-muted mb-6">Sắp ra mắt. Hãy tiếp tục học để chờ nhân vật mới nhé!</p>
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
