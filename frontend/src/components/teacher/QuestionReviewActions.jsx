import { useEffect, useId, useRef, useState } from "react";
import { actionClass, primaryClass, QuestionField } from "./teacherUi";

const actions = {
  submit: { title: "Gửi duyệt", note: "Bạn có thể sửa lại nếu quản trị viên trả câu hỏi về." },
  publish: { title: "Xuất bản", note: "Câu hỏi sẽ có thể được chọn cho các lượt học mới." },
  reject: { title: "Trả về bản nháp" },
  archive: { title: "Lưu trữ", note: "Câu sẽ rời ngân hàng của Level. Hệ thống sẽ chặn nếu ngân hàng không còn đủ câu theo yêu cầu." },
};

export default function QuestionReviewActions({ role, status, dirty = false, busy, onAction }) {
  const [action, setAction] = useState(null);
  const [reason, setReason] = useState("");
  const dialog = useRef(null);
  const titleId = useId();
  const available = role === "TEACHER" && status === "DRAFT" ? ["submit"]
    : role === "ADMIN" && status === "IN_REVIEW" ? ["publish", "reject"]
    : role === "ADMIN" && status === "PUBLISHED" ? ["archive"] : [];

  useEffect(() => {
    if (action && !dialog.current.open) dialog.current.showModal();
  }, [action]);

  if (!available.length) return null;

  const confirm = event => {
    event.preventDefault();
    if (!action || busy || (action === "reject" && !reason.trim())) return;
    dialog.current.close();
    onAction(action, reason.trim());
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {available.map(key => (
          <button key={key} type="button" className={key === "reject" ? actionClass : primaryClass}
            disabled={busy || (key === "submit" && dirty)} onClick={() => { setReason(""); setAction(key); }}>
            {actions[key].title}
          </button>
        ))}
        {dirty && role === "TEACHER" && <p className="text-sm text-muted">Lưu thay đổi trước khi gửi duyệt.</p>}
      </div>
      <dialog ref={dialog} aria-labelledby={titleId} onClose={() => setAction(null)}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-line bg-surface p-5 text-ink backdrop:bg-night/60 sm:p-6">
        {action && <form onSubmit={confirm} className="space-y-4">
          <h2 id={titleId} className="font-display text-lg font-bold">{actions[action].title} câu hỏi?</h2>
          {actions[action].note && <p className="text-sm text-muted">{actions[action].note}</p>}
          {action === "reject" && <QuestionField label="Lý do trả về" as="textarea" rows={4} maxLength={1000} required
            value={reason} onChange={event => setReason(event.target.value)} />}
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" className={actionClass} onClick={() => dialog.current.close()}>Hủy</button>
            <button type="submit" className={primaryClass} disabled={busy || (action === "reject" && !reason.trim())}>
              Xác nhận
            </button>
          </div>
        </form>}
      </dialog>
    </>
  );
}
