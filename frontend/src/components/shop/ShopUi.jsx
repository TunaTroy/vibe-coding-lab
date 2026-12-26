import { useEffect, useId, useRef } from "react";
import { NavLink } from "react-router-dom";
import AcademyIcon from "../ui/AcademyIcon";
import Button from "../ui/Button";
import { shopErrorMessage } from "../../services/shopService";
import { statusLabels } from "./shopModel";

export const panelClass = "academy-card min-w-0 p-4 sm:p-6";
export const titleClass = "break-words font-display text-xl font-bold text-ink";
export const focusClass = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";
export const buttonClass = "min-h-11 min-w-11 max-w-full";
const statusStyles = {
  REQUESTED: "bg-training-soft text-ink", APPROVED: "bg-selected-soft text-ink",
  FULFILLED: "bg-success-soft text-success", REJECTED: "bg-error-soft text-error", CANCELLED: "bg-surface-muted text-muted",
};

export function ShopHeading({ title, children }) {
  return <header className="flex flex-wrap items-center justify-between gap-4 border-l-4 border-training py-2 pl-4">
    <h1 className="font-display text-3xl font-extrabold text-ink sm:text-4xl">{title}</h1>
    {children}
  </header>;
}

export function ShopStatus({ status }) {
  return <span className={`w-fit rounded-full px-3 py-1 text-xs font-bold ${statusStyles[status]}`}>{statusLabels[status]}</span>;
}

export function GiftIcon({ item }) {
  return <span aria-hidden="true" className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-line bg-training-soft text-3xl text-accent">
    {item.emoji || <AcademyIcon name={item.iconKey} className="h-8 w-8" />}
  </span>;
}

export function ShopError({ error, retry, variant = "page" }) {
  if (!error) return null;
  const preparing = error.code === "SHOP_NOT_CONFIGURED";
  const container = variant === "page" ? "rounded-xl border p-4" : "rounded-lg p-3";
  return <div role={preparing ? "status" : "alert"} className={`space-y-3 break-words ${container} ${preparing ? "border-line bg-surface-muted text-ink" : "border-error bg-error-soft text-error"}`}>
    <p className="text-sm font-semibold">{shopErrorMessage(error)}</p>
    {retry && <Button type="button" variant="secondary" className={buttonClass} onClick={retry}>Thử lại</Button>}
  </div>;
}

export function ShopLoading({ children }) {
  return <p role="status" className="py-3 text-sm text-muted">{children}</p>;
}

export function ShopPagination({ before, next, onPrevious, onNext, disabled }) {
  if (!before && !next) return null;
  return <nav aria-label="Phân trang yêu cầu" className="flex flex-wrap gap-2">
    <Button type="button" variant="secondary" className={buttonClass} disabled={disabled || !before} onClick={onPrevious}>Trang trước</Button>
    <Button type="button" variant="secondary" className={buttonClass} disabled={disabled || !next} onClick={onNext}>Trang sau</Button>
  </nav>;
}

export function ShopDialog({ title, children, onClose, busy }) {
  const dialog = useRef(null);
  const titleId = useId();
  useEffect(() => {
    const node = dialog.current;
    const trigger = document.activeElement;
    node.showModal();
    return () => {
      node.close();
      if (trigger?.isConnected) trigger.focus();
    };
  }, []);
  return <dialog ref={dialog} aria-labelledby={titleId} aria-busy={busy}
    className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border border-line bg-surface p-5 text-ink shadow-xl backdrop:bg-night/55 sm:p-6"
    onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}>
    <h2 className={titleClass} id={titleId}>{title}</h2>
    {children}
  </dialog>;
}

export function AdminShopNav() {
  return <nav aria-label="Điều hướng quản lý Cửa hàng" className="flex flex-wrap gap-2">
    {[["/admin/shop/items", "Danh mục quà"], ["/admin/shop/redemptions", "Yêu cầu đổi quà"]].map(([to, label]) =>
      <NavLink key={to} to={to} className={({ isActive }) =>
        `inline-flex min-h-11 items-center rounded-lg border px-4 py-2 text-sm font-semibold ${focusClass} ${isActive ? "border-training bg-training-soft text-ink" : "border-line bg-surface text-muted"}`}>
        {label}
      </NavLink>)}
  </nav>;
}
