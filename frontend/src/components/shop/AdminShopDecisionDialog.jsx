import { useState } from "react";
import { QuestionField as Field } from "../teacher/teacherUi";
import Button from "../ui/Button";
import { decisionLabels, formatNumber } from "./shopModel";
import { buttonClass, ShopDialog, ShopError } from "./ShopUi";

export default function AdminShopDecisionDialog({ order, decision, busy, error, onClose, onConfirm }) {
  const [reason, setReason] = useState("");
  const rejecting = decision === "reject";
  const conflict = error?.status === 409;
  return <ShopDialog title={decisionLabels[decision]} busy={busy} onClose={onClose}>
    <form className="mt-4 space-y-4" onSubmit={event => {
      event.preventDefault();
      if (!busy && !conflict && (!rejecting || reason.trim())) onConfirm(reason.trim());
    }}>
      <p className="break-words text-sm text-muted"><strong>{order.itemSnapshot.title}</strong> · {order.learnerName}</p>
      {rejecting && <>
        <p className="text-sm text-muted">Từ chối sẽ hoàn {formatNumber(order.coinsSpent)} Đô la Đạt cho học sinh.</p>
        <Field as="textarea" label="Lý do từ chối" value={reason} maxLength={240} rows={3} required
          onChange={event => setReason(event.target.value)} error={error?.errors?.reason?.[0]} />
      </>}
      <ShopError error={error} variant="dialog" />
      <div className="flex flex-wrap justify-end gap-2">
        <Button type="button" variant="secondary" className={buttonClass} disabled={busy} onClick={onClose}>Đóng</Button>
        <Button type="submit" variant={rejecting ? "danger" : "primary"} className={buttonClass}
          disabled={busy || conflict || (rejecting && !reason.trim())}>Xác nhận</Button>
      </div>
    </form>
  </ShopDialog>;
}
