import { useId } from "react";
import { tiers, tierLabels } from "./shopModel";
import { focusClass } from "./ShopUi";

export default function ShopTierTabs({ selected, onSelect, children }) {
  const id = useId();
  function pickWithKeyboard(event, index) {
    const last = tiers.length - 1;
    const moves = { ArrowRight: (index + 1) % tiers.length, ArrowLeft: (index + last) % tiers.length, Home: 0, End: last };
    if (!Object.hasOwn(moves, event.key)) return;
    event.preventDefault();
    const tier = tiers[moves[event.key]];
    onSelect(tier);
    document.getElementById(`${id}-${tier}`).focus();
  }

  return <section className="space-y-4">
    <div className="shop-catalog-tabs" role="tablist" aria-label="Mức quà">
      {tiers.map((tier, index) => <button key={tier} id={`${id}-${tier}`} type="button" role="tab"
        aria-selected={selected === tier} aria-controls={`${id}-panel-${tier}`} tabIndex={selected === tier ? 0 : -1}
        onClick={() => onSelect(tier)} onKeyDown={event => pickWithKeyboard(event, index)}
        className={`shop-catalog-tab ${focusClass}`}>
        {tierLabels[tier]}
      </button>)}
    </div>
    {tiers.map(tier => <div role="tabpanel" key={tier} id={`${id}-panel-${tier}`}
      aria-labelledby={`${id}-${tier}`} hidden={tier !== selected} tabIndex={0} className={`space-y-4 rounded-lg ${focusClass}`}>
      {tier === selected && children}
    </div>)}
  </section>;
}
