import catalog from "./shopShowcase.json";

const byTitle = new Map(catalog.map(item => [item.title, item]));

export const showcaseArt = key => `${import.meta.env.BASE_URL}shop/catalog/${key}.webp`;

export function shopItemArt(item) {
  const entry = byTitle.get(item.title);
  return entry?.tier === item.tier ? entry : null;
}
