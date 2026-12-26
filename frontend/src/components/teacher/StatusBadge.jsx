export const questionStatuses = {
  DRAFT: { label: "Bản nháp", className: "bg-surface-muted text-muted" },
  IN_REVIEW: { label: "Chờ duyệt", className: "bg-selected-soft text-selected" },
  PUBLISHED: { label: "Đã xuất bản", className: "bg-success-soft text-success" },
  ARCHIVED: { label: "Đã lưu trữ", className: "bg-surface-muted text-muted" },
};

export default function StatusBadge({ status }) {
  const badge = questionStatuses[status];
  return badge && <span className={`inline-block rounded-full border border-line px-2.5 py-1 text-xs font-semibold ${badge.className}`}>{badge.label}</span>;
}
