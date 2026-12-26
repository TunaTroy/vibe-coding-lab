import Button from "../ui/Button";
import { formatNumber, formatShopDate, tierLabels } from "./shopModel";
import { buttonClass, panelClass, ShopError, ShopLoading, ShopPagination, ShopStatus, titleClass } from "./ShopUi";

export default function ShopRedemptionHistory({ resource, page, busy, onCancel, onNext, onPrevious }) {
  const { data, loading, error, refresh } = resource;
  return <section aria-labelledby="shop-history" className={`${panelClass} space-y-4`}>
    <h2 id="shop-history" className={titleClass}>Lịch sử yêu cầu</h2>
    <ShopError error={error} retry={refresh} />
    {loading && <ShopLoading>Đang tải lịch sử…</ShopLoading>}
    {data && (data.items.length ? <ul className="divide-y divide-line">
      {data.items.map(row => <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
        <div className="min-w-0 space-y-1">
          <p className="break-words font-semibold text-ink">{row.itemSnapshot.title}</p>
          <p className="text-sm text-muted">{tierLabels[row.tier]} · {formatShopDate(row.requestedAt)} · {formatNumber(row.coinsSpent)} Đô la Đạt</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ShopStatus status={row.status} />
          {row.status === "REQUESTED" && <Button type="button" variant="secondary" className={buttonClass}
            disabled={loading || busy} onClick={() => onCancel(row)}>Hủy yêu cầu</Button>}
        </div>
      </li>)}
    </ul> : <p className="text-sm text-muted">Bạn chưa có yêu cầu đổi quà nào.</p>)}
    <ShopPagination before={page} next={data?.next} disabled={loading || busy} onPrevious={onPrevious} onNext={() => onNext(data.next)} />
  </section>;
}
