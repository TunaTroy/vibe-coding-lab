import { useId } from "react";
import AcademyIcon from "../ui/AcademyIcon";
import Button from "../ui/Button";
import { formatNumber, giftAvailability } from "./shopModel";
import { buttonClass, GiftIcon } from "./ShopUi";
import { shopItemArt, showcaseArt } from "./shopShowcase";

export default function ShopItemCard({ item, coins, remaining, disabled, onRequest }) {
  const id = useId();
  const { affordable, canRequest, progress } = giftAvailability(coins, item.priceCoins, remaining);
  const art = shopItemArt(item);
  const status = affordable
    ? (remaining > 0 ? "Đủ Đô la Đạt" : "Đã dùng hết hạn mức kỳ này")
    : `Chưa đủ Đô la Đạt · Cần thêm ${formatNumber(item.priceCoins - progress)}`;

  return <article aria-labelledby={id} className="shop-gift">
    <div className="shop-gift-picture" style={art && { backgroundColor: art.background }}>
      {art ? <img src={showcaseArt(art.key)} alt="" width="358" height="358" decoding="async" loading="lazy" /> : <GiftIcon item={item} />}
    </div>
    <div className="shop-gift-body">
      <h3 id={id}>{item.title}</h3>
      <p className="shop-gift-description">{item.description}</p>
      <p className="shop-gift-price"><AcademyIcon name="coin" className="h-5 w-5 shrink-0" /> {formatNumber(item.priceCoins)} Đô la Đạt</p>
      <div className="shop-gift-progress">
        <p className={canRequest ? "text-success" : "text-muted"}>{status}</p>
        <progress aria-label={`Tiến độ đổi ${item.title}`} max={item.priceCoins} value={progress} />
      </div>
      <Button type="button" className={buttonClass} disabled={disabled || !canRequest} onClick={() => onRequest(item)}>Xin quà</Button>
    </div>
  </article>;
}
