import { useState } from "react";
import Button from "../ui/Button";
import { formatNumber } from "./shopModel";
import { buttonClass, ShopDialog, ShopError } from "./ShopUi";

export default function ShopRequestDialog({ item, coins, busy, error, onClose, onConfirm, onRefresh }) {
  const [reviewing, setReviewing] = useState(false);
  const offerChanged = error?.status === 409;
  return <ShopDialog title={reviewing ? "Kiểm tra yêu cầu" : "Xin đổi quà"} busy={busy} onClose={onClose}>
    <form className="mt-4 space-y-4" onSubmit={event => {
      event.preventDefault();
      if (reviewing) onConfirm();
      else setReviewing(true);
    }}>
      <p className="break-words font-bold">{item.title}</p>
      {reviewing ? <>
        <dl className="space-y-2 rounded-xl bg-surface-muted p-3 text-sm">
          <div className="flex flex-wrap justify-between gap-2"><dt>Số Đô la Đạt sẽ trừ</dt><dd className="font-bold">{formatNumber(item.priceCoins)}</dd></div>
          <div className="flex flex-wrap justify-between gap-2"><dt>Số dư sau khi gửi</dt><dd className="font-bold">{formatNumber(coins - item.priceCoins)}</dd></div>
        </dl>
        <p className="text-sm text-muted">Yêu cầu sẽ chờ phụ huynh duyệt. Bạn có thể hủy khi yêu cầu còn chờ duyệt.</p>
      </> : <p className="text-sm text-muted">Giá quà là {formatNumber(item.priceCoins)} Đô la Đạt.</p>}
      <ShopError error={error} variant="dialog" />
      <div className="flex flex-wrap justify-end gap-2">
        <Button type="button" variant="secondary" className={buttonClass} disabled={busy} onClick={onClose}>Đóng</Button>
        {offerChanged ? <Button type="button" className={buttonClass} disabled={busy} onClick={onRefresh}>Tải lại danh mục</Button>
          : <Button type="submit" className={buttonClass} disabled={busy}>{reviewing ? "Gửi yêu cầu" : "Kiểm tra yêu cầu"}</Button>}
      </div>
    </form>
  </ShopDialog>;
}
