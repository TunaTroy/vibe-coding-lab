import { useState } from "react";
import AdminShopItemForm from "../../components/shop/AdminShopItemForm";
import { AdminShopNav, buttonClass, GiftIcon, panelClass, ShopError, ShopHeading, ShopLoading } from "../../components/shop/ShopUi";
import { formatNumber, tiers, tierLabels } from "../../components/shop/shopModel";
import useShopAction from "../../components/shop/useShopAction";
import useShopResource from "../../components/shop/useShopResource";
import { QuestionField as Field } from "../../components/teacher/teacherUi";
import Button from "../../components/ui/Button";
import { getAdminShopItems, saveShopItem } from "../../services/shopService";

export default function AdminShopCatalogPage() {
  const catalog = useShopResource(getAdminShopItems);
  const action = useShopAction();
  const [editor, setEditor] = useState(null);
  const [tier, setTier] = useState("");
  const [notice, setNotice] = useState("");
  const items = catalog.data?.items.filter(item => !tier || item.tier === tier) ?? [];

  function close() {
    setEditor(null);
    action.setError(null);
  }

  function persist(fields, item) {
    return action.run(async () => {
      const saved = await saveShopItem(fields, item);
      close();
      setNotice(`Đã lưu ${saved.title}.`);
      await catalog.refresh();
    }, error => {
      if (!editor && error.status === 409) void catalog.refresh();
    });
  }

  return <div className="mx-auto max-w-6xl space-y-6">
    <ShopHeading title="Danh mục quà">
      {catalog.data && <Button type="button" className={buttonClass} disabled={catalog.loading || action.busy}
        onClick={() => { action.setError(null); setEditor({ item: null }); }}>Thêm quà</Button>}
    </ShopHeading>
    <AdminShopNav />
    <ShopError error={catalog.error} retry={catalog.refresh} />
    {!editor && <ShopError error={action.error} />}
    {catalog.loading && <ShopLoading>Đang tải danh mục…</ShopLoading>}
    {notice && <p role="status" className="rounded-xl bg-success-soft p-3 text-sm font-semibold text-success">{notice}</p>}
    {catalog.data && <>
      <div className={`${panelClass} flex flex-wrap items-center justify-between gap-3`}>
        <Field as="select" label="Mức quà" value={tier} onChange={event => setTier(event.target.value)}>
          <option value="">Tất cả mức</option>
          {tiers.map(key => <option key={key} value={key}>{tierLabels[key]}</option>)}
        </Field>
        <p className="text-sm text-muted">{formatNumber(catalog.data.policy.coinsPer1000Vnd)} Đô la Đạt / 1.000 VND</p>
      </div>
      {items.length ? <ul className="grid gap-4 md:grid-cols-2">
        {items.map(item => <li key={item.id} className={`${panelClass} flex flex-col gap-4`}>
          <div className="flex items-start gap-3">
            <GiftIcon item={item} />
            <div className="min-w-0 flex-1">
              <p className="break-words text-xs font-semibold text-muted">{tierLabels[item.tier]} · {item.active ? "Đang bán" : "Ngừng bán"}</p>
              <h2 className="break-words text-lg font-bold text-ink">{item.title}</h2>
              <p className="break-words text-sm font-semibold text-accent">{formatNumber(item.priceVnd)} VND · {formatNumber(item.priceCoins)} Đô la Đạt</p>
            </div>
          </div>
          <p className="flex-1 break-words text-sm text-muted">{item.description}</p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="secondary" className={buttonClass} disabled={catalog.loading || action.busy}
              onClick={() => { action.setError(null); setEditor({ item }); }}>Sửa quà</Button>
            <Button type="button" variant="ghost" className={buttonClass} disabled={catalog.loading || action.busy}
              onClick={() => persist({ active: !item.active }, item)}>{item.active ? "Ngừng bán" : "Bật bán"}</Button>
          </div>
        </li>)}
      </ul> : <p className={`${panelClass} text-sm text-muted`}>Chưa có quà ở mức này.</p>}
    </>}
    {editor && catalog.data && <AdminShopItemForm item={editor.item} policy={catalog.data.policy} busy={action.busy}
      error={action.error} onClose={close} onSave={fields => persist(fields, editor.item)}
      onRefresh={() => { close(); void catalog.refresh(); }} />}
  </div>;
}
