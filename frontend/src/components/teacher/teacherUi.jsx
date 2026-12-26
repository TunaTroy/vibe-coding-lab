import { useId } from "react";

const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";
export const actionClass = `inline-flex min-h-11 min-w-11 max-w-full items-center justify-center rounded-lg border border-line bg-surface px-4 py-2 text-center text-sm font-semibold text-ink hover:bg-training-soft disabled:cursor-not-allowed disabled:opacity-50 ${focus}`;
export const primaryClass = `${actionClass} border-transparent !bg-training !text-white hover:brightness-95`;
export const panelClass = "min-w-0 rounded-2xl border border-line bg-surface p-4 sm:p-6";

export function TeacherHeading({ title, children }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-l-4 border-training py-2 pl-4">
      <h1 className="min-w-0 break-words font-display text-2xl font-bold text-ink sm:text-3xl">{title}</h1>
      {children}
    </header>
  );
}

export function QuestionField({ label, error, hint, as: Control = "input", children, ...props }) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");
  return (
    <div className="min-w-0 space-y-1">
      <label htmlFor={id} className="block text-sm font-semibold text-ink">{label}</label>
      {hint && <p id={`${id}-hint`} className="text-xs text-muted">{hint}</p>}
      <Control {...props} id={id} aria-invalid={Boolean(error)} aria-describedby={describedBy || undefined}
        className={`block min-h-11 w-full min-w-0 max-w-full rounded-lg border bg-surface px-3 py-2 text-base text-ink disabled:bg-surface-muted ${error ? "border-error" : "border-line"} ${focus}`}>
        {children}
      </Control>
      {error && <p id={`${id}-error`} className="text-sm text-error">{error}</p>}
    </div>
  );
}
