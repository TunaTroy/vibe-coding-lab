import { useCallback, useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import Button from "../components/ui/Button";
import ShopItemCard from "../components/shop/ShopItemCard";
import ShopRedemptionHistory from "../components/shop/ShopRedemptionHistory";
import ShopRequestDialog from "../components/shop/ShopRequestDialog";
import ShopTierTabs from "../components/shop/ShopTierTabs";
import { formatNumber, tierLabels } from "../components/shop/shopModel";
import { buttonClass, panelClass, ShopDialog, ShopError, ShopLoading } from "../components/shop/ShopUi";
import { showcaseArt } from "../components/shop/shopShowcase";
import "../components/shop/shopCatalog.css";
import useShopAction from "../components/shop/useShopAction";
import useShopResource from "../components/shop/useShopResource";
import { cancelShopRequest, getShopHistory, getShopItems, requestShopItem } from "../services/shopService";

export default function ShopPage() {
  const { onShopBalance } = useOutletContext();
  const [tier, setTier] = useState("WEEK");
  const [cursors, setCursors] = useState([]);
  const [selected, setSelected] = useState(null);
  const [cancelling, setCancelling] = useState(null);
  const [notice, setNotice] = useState("");
  const pending = useRef(new Map());
  const action = useShopAction();
  const catalog = useShopResource(getShopItems);
  const before = cursors.at(-1);
  const loadHistory = useCallback(() => getShopHistory(before), [before]);
  const history = useShopResource(loadHistory);
  const coins = catalog.data?.coins ?? null;
  const limit = catalog.data?.limits.find(entry => entry.tier === tier);
  const items = catalog.data?.items.filter(item => item.tier === tier) ?? [];

  useEffect(() => {
    if (coins !== null) onShopBalance(coins);
  }, [coins, onShopBalance]);
  useEffect(() => () => onShopBalance(null), [onShopBalance]);

  function close() {
    action.setError(null);
    setSelected(null);
    setCancelling(null);
  }

  async function refreshAfterChange(nextCoins, message) {
    onShopBalance(nextCoins);
    setNotice(message);
    close();
    if (before) setCursors([]);
    await Promise.all([catalog.refresh(), before ? undefined : history.refresh()]);
  }

  function submitRequest() {
    return action.run(async () => {
      const key = selected.id + ":" + selected.version;
      const requestId = pending.current.get(key) ?? crypto.randomUUID();
      pending.current.set(key, requestId);
      try {
        const result = await requestShopItem(selected, requestId);
        pending.current.delete(key);
        await refreshAfterChange(result.coins, "Đã gửi yêu cầu đổi quà.");
      } catch (error) {
        if (error.status >= 400 && error.status < 500) pending.current.delete(key);
        throw error;
      }
    });
  }

  function cancelRequest() {
    return action.run(async () => {
      const result = await cancelShopRequest(cancelling.id);
      await refreshAfterChange(result.coins, "Đã hủy yêu cầu và hoàn Đô la Đạt.");
    }, error => {
      if (error.status === 409) void history.refresh();
    });
  }

  return <div className="shop-catalog mx-auto max-w-6xl">
    <header className="shop-catalog-hero">
      <div className="shop-catalog-intro">
        <h1>Cửa hàng</h1>
        <p>Dùng Đô la Đạt để xin món quà em thích. Phụ huynh sẽ xem yêu cầu trước khi trao quà.</p>
        <a href="#shop-history" className="shop-catalog-history">Xem lịch sử yêu cầu <span aria-hidden="true">↓</span></a>
      </div>
      <div className="shop-catalog-hero-art" aria-hidden="true">
        <img src={showcaseArt("football")} alt="" width="358" height="358" />
        <img src={showcaseArt("puzzle-cube")} alt="" width="358" height="358" />
        <img src={showcaseArt("yoyo")} alt="" width="358" height="358" />
      </div>
    </header>
    <ShopTierTabs selected={tier} onSelect={setTier}>
      <ShopError error={catalog.error} retry={catalog.refresh} />
      {catalog.loading && <ShopLoading>Đang tải quà…</ShopLoading>}
      {limit && <>
        <div className="shop-catalog-section-heading">
          <h2>Quà theo {tierLabels[tier].toLowerCase()}</h2>
          <p>Hạn mức kỳ này <strong>{limit.remaining}/{limit.limit} lượt</strong></p>
        </div>
        {items.length ? <div className="shop-catalog-grid">
          {items.map(item => <ShopItemCard key={item.id} item={item} coins={coins} remaining={limit.remaining}
            disabled={action.busy || catalog.loading} onRequest={setSelected} />)}
        </div> : <p className={`${panelClass} text-sm text-muted`}>Chưa có quà đang mở đổi ở mức {tierLabels[tier].toLowerCase()}.</p>}
      </>}
    </ShopTierTabs>
    {notice && <p role="status" className="rounded-xl bg-success-soft p-3 text-sm font-semibold text-success">{notice}</p>}
    <ShopRedemptionHistory resource={history} page={before} busy={action.busy} onCancel={setCancelling}
      onNext={cursor => setCursors(previous => [...previous, cursor])}
      onPrevious={() => setCursors(previous => previous.slice(0, -1))} />
    {selected && <ShopRequestDialog item={selected} coins={coins} busy={action.busy} error={action.error}
      onClose={close} onConfirm={submitRequest} onRefresh={() => {
        close();
        void catalog.refresh();
        void history.refresh();
      }} />}
    {cancelling && <ShopDialog title="Hủy yêu cầu đổi quà" busy={action.busy} onClose={close}>
      <div className="mt-4 space-y-4">
        <p className="break-words text-sm text-muted">Hủy yêu cầu đổi <strong>{cancelling.itemSnapshot.title}</strong> sẽ hoàn {formatNumber(cancelling.coinsSpent)} Đô la Đạt.</p>
        <ShopError error={action.error} variant="dialog" />
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="secondary" className={buttonClass} disabled={action.busy} onClick={close}>Giữ yêu cầu</Button>
          <Button type="button" variant="danger" className={buttonClass} disabled={action.busy || action.error?.status === 409}
            onClick={cancelRequest}>Xác nhận hủy</Button>
        </div>
      </div>
    </ShopDialog>}
  </div>;
}
