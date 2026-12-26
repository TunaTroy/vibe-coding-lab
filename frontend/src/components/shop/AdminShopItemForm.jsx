import { useState } from "react";
import { QuestionField as Field } from "../teacher/teacherUi";
import Button from "../ui/Button";
import { formatNumber, iconLabels, itemDraft, tiers, tierLabels, validateShopDraft } from "./shopModel";
import { buttonClass, ShopDialog, ShopError } from "./ShopUi";

export default function AdminShopItemForm({ item, policy, busy, error, onClose, onSave, onRefresh }) {
  const [draft, setDraft] = useState(() => itemDraft(item));
  const [errors, setErrors] = useState({});
  const change = key => event => {
    const value = event.target.value;
    setDraft(previous => ({ ...previous, [key]: value }));
  };
  const fieldError = key => errors[key] || error?.errors?.[key]?.[0];
  const bounds = policy.tiers[draft.tier];
  const range = `${formatNumber(bounds.minVnd)}–${formatNumber(bounds.maxVnd)} VND`;
  const conflict = error?.code === "SHOP_OFFER_CHANGED";

  const submit = event => {
    event.preventDefault();
    if (conflict) return;
    const result = validateShopDraft(draft, policy);
    setErrors(result.errors);
    if (Object.keys(result.errors).length === 0) onSave(result.fields);
  };

  return <ShopDialog title={item ? "Sửa quà" : "Thêm quà"} busy={busy} onClose={onClose}>
    <form className="mt-4 space-y-4" onSubmit={submit} noValidate>
      <Field label="Tên quà" value={draft.title} maxLength={80} required onChange={change("title")} error={fieldError("title")} />
      <Field as="textarea" label="Mô tả" value={draft.description} maxLength={360} rows={3} required
        onChange={change("description")} error={fieldError("description")} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field as="select" label="Mức quà" value={draft.tier} onChange={change("tier")} error={fieldError("tier")}>
          {tiers.map(tier => <option key={tier} value={tier}>{tierLabels[tier]}</option>)}
        </Field>
        <Field label="Giá VND" inputMode="numeric" value={draft.priceVnd} hint={range} onChange={change("priceVnd")} error={fieldError("priceVnd")} />
        <Field as="select" label="Loại hình minh họa" value={draft.art} onChange={change("art")}>
          <option value="emoji">Emoji</option><option value="icon">Biểu tượng</option>
        </Field>
        {draft.art === "emoji"
          ? <Field label="Emoji" value={draft.emoji} maxLength={24} onChange={change("emoji")} error={fieldError("emoji")} />
          : <Field as="select" label="Biểu tượng" value={draft.iconKey} onChange={change("iconKey")} error={fieldError("iconKey")}>
            {Object.entries(iconLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </Field>}
        <Field label="Thứ tự hiển thị" inputMode="numeric" value={draft.sortOrder} onChange={change("sortOrder")} error={fieldError("sortOrder")} />
        <Field as="select" label="Trạng thái bán" value={draft.active ? "active" : "inactive"}
          onChange={event => setDraft(previous => ({ ...previous, active: event.target.value === "active" }))}>
          <option value="inactive">Ngừng bán</option><option value="active">Đang bán</option>
        </Field>
      </div>
      <ShopError error={error} variant="dialog" />
      <div className="flex flex-wrap justify-end gap-2">
        <Button type="button" variant="secondary" className={buttonClass} disabled={busy} onClick={onClose}>Đóng</Button>
        {conflict ? <Button type="button" className={buttonClass} disabled={busy} onClick={onRefresh}>Đóng và tải bản mới</Button>
          : <Button type="submit" className={buttonClass} disabled={busy}>Lưu quà</Button>}
      </div>
    </form>
  </ShopDialog>;
}
