import { useCallback, useState } from "react";
import { useOutletContext } from "react-router-dom";
import AdminShopDecisionDialog from "../../components/shop/AdminShopDecisionDialog";
import { AdminShopNav, buttonClass, panelClass, ShopError, ShopHeading, ShopLoading, ShopPagination, ShopStatus, titleClass } from "../../components/shop/ShopUi";
import { availableDecisions, decisionLabels, formatNumber, formatShopDate, statusLabels, tierLabels } from "../../components/shop/shopModel";
import useShopAction from "../../components/shop/useShopAction";
import useShopResource from "../../components/shop/useShopResource";
import { QuestionField as Field } from "../../components/teacher/teacherUi";
import Button from "../../components/ui/Button";
import { decideShopRequest, getShopQueue } from "../../services/shopService";

export default function AdminShopRedemptionsPage() {
  const { shopSummary } = useOutletContext();
  const [status, setStatus] = useState("REQUESTED");
  const [cursors, setCursors] = useState([]);
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState("");
  const before = cursors.at(-1);
  const load = useCallback(() => getShopQueue(status, before), [status, before]);
  const queue = useShopResource(load);
  const action = useShopAction();

  function close() {
    action.setError(null);
    setDialog(null);
  }

  function decide(reason) {
    return action.run(async () => {
      const updated = await decideShopRequest(dialog.order.id, dialog.decision, reason);
      close();
      setNotice(`Đã cập nhật yêu cầu · ${statusLabels[updated.status]}.`);
      if (before) setCursors([]);
      await Promise.all([shopSummary.refresh(), before ? undefined : queue.refresh()]);
    }, error => {
      if (error.status === 409) {
        void shopSummary.refresh();
        void queue.refresh();
      }
    });
  }

  return <div className="mx-auto max-w-6xl space-y-6">
    <ShopHeading title="Yêu cầu đổi quà" />
    <AdminShopNav />
    <section aria-labelledby="shop-commitments" className={`${panelClass} space-y-4`}>
      <h2 id="shop-commitments" className={titleClass}>VND đã cam kết trong kỳ</h2>
      <ShopError error={shopSummary.error} retry={shopSummary.refresh} />
      {shopSummary.loading && <ShopLoading>Đang tải tổng cam kết…</ShopLoading>}
      {shopSummary.data && <dl className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        {shopSummary.data.periods.map(period => <div key={period.tier} className="min-w-0 rounded-xl bg-training-soft p-3">
          <dt className="text-xs font-semibold text-muted">{tierLabels[period.tier]} · {period.periodKey}</dt>
          <dd className="break-words text-base font-bold text-ink">{formatNumber(period.committedVnd)} VND</dd>
        </div>)}
      </dl>}
    </section>
    <section aria-labelledby="shop-admin-queue" className={`${panelClass} space-y-4`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="shop-admin-queue" className={titleClass}>Danh sách yêu cầu</h2>
        <Field as="select" label="Trạng thái" value={status}
          onChange={event => { setStatus(event.target.value); setCursors([]); }}>
          <option value="">Tất cả trạng thái</option>
          {Object.entries(statusLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </Field>
      </div>
      {notice && <p role="status" className="rounded-xl bg-success-soft p-3 text-sm font-semibold text-success">{notice}</p>}
      <ShopError error={queue.error} retry={queue.refresh} />
      {queue.loading && <ShopLoading>Đang tải yêu cầu…</ShopLoading>}
      {queue.data && (queue.data.items.length ? <ul className="divide-y divide-line">
        {queue.data.items.map(order => <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="min-w-0 space-y-1">
            <h3 className="break-words font-bold text-ink">{order.itemSnapshot.title}</h3>
            <p className="break-words text-sm text-muted">{order.learnerName} · {tierLabels[order.tier]} · {formatShopDate(order.requestedAt)}</p>
            <p className="text-sm font-semibold text-accent">{formatNumber(order.itemSnapshot.priceVnd)} VND · {formatNumber(order.coinsSpent)} Đô la Đạt</p>
            {order.rejectionReason && <p className="whitespace-pre-wrap break-words text-sm text-muted">Lý do từ chối: {order.rejectionReason}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ShopStatus status={order.status} />
            {availableDecisions(order.status).map(decision => <Button key={decision} type="button"
              variant={decision === "reject" ? "secondary" : "primary"} className={buttonClass}
              disabled={action.busy || queue.loading} onClick={() => setDialog({ order, decision })}>{decisionLabels[decision]}</Button>)}
          </div>
        </li>)}
      </ul> : <p className="text-sm text-muted">Không có yêu cầu ở trạng thái này.</p>)}
      <ShopPagination before={before} next={queue.data?.next} disabled={queue.loading || action.busy}
        onPrevious={() => setCursors(previous => previous.slice(0, -1))}
        onNext={() => setCursors(previous => [...previous, queue.data.next])} />
    </section>
    {dialog && <AdminShopDecisionDialog order={dialog.order} decision={dialog.decision} busy={action.busy}
      error={action.error} onClose={close} onConfirm={decide} />}
  </div>;
}
