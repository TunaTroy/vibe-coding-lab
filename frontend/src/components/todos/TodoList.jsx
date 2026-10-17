/* ============================================================
   TodoList — refactor từ todos/TodoList.jsx + TodoItem.jsx
   (ghép lại vì TodoItem chỉ render bên trong TodoList).
   ============================================================ */

export default function TodoList({ todos, onToggle, onDelete }) {
  if (todos.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-line px-6 py-10 text-center">
        <p className="text-3xl" aria-hidden>🗒️</p>
        <p className="mt-2 text-sm text-muted">
          Chưa có ghi chú nào. Thêm mục tiêu luyện tập đầu tiên của bạn!
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-2.5">
      {todos.map((todo) => (
        <li
          key={todo.id}
          className="group flex items-center gap-3 rounded-xl border border-line bg-surface-muted px-4 py-3 transition-all duration-200 hover:border-line hover:bg-surface-muted"
        >
          <button
            type="button"
            onClick={() => onToggle(todo.id)}
            aria-label={todo.completed ? "Đánh dấu chưa xong" : "Đánh dấu hoàn thành"}
            className={`w-11 h-11 shrink-0 rounded-md border flex items-center justify-center transition-all duration-200
              ${
                todo.completed
                  ? "bg-gradient-to-br from-gold-deep to-gold-bright border-line"
                  : "border-line hover:border-line"
              }`}
          >
            {todo.completed && (
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                <path d="M2 7.5 5.5 11 12 3.5" stroke="#131313" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>

          <div className="min-w-0 flex-1">
            <p
              className={`text-sm font-medium break-words transition-all duration-200 ${
                todo.completed ? "text-muted line-through" : "text-ink"
              }`}
            >
              {todo.title}
            </p>
            <p className="font-sans text-sm text-muted">
              {new Date(todo.createdAt).toLocaleDateString("vi-VN")}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onDelete(todo.id)}
            aria-label={`Xóa: ${todo.title}`}
            className="min-h-11 min-w-11 shrink-0 rounded-lg p-2 text-muted transition-all duration-200 hover:bg-error-soft hover:text-error group-hover:opacity-100 focus-visible:opacity-100"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
              <line x1="10" y1="11" x2="10" y2="17" />
              <line x1="14" y1="11" x2="14" y2="17" />
            </svg>
          </button>
        </li>
      ))}
    </ul>
  );
}
