export const tierLabels = { WEEK: "Tuần", MONTH: "Tháng", QUARTER: "Quý", YEAR: "Năm" };
export const tiers = Object.keys(tierLabels);
export const statusLabels = {
  REQUESTED: "Chờ duyệt", APPROVED: "Đã duyệt", FULFILLED: "Đã trao",
  REJECTED: "Đã từ chối", CANCELLED: "Đã hủy",
};
export const iconLabels = { book: "Sách", star: "Ngôi sao", trophy: "Cúp", flag: "Lá cờ", medal: "Huy chương", target: "Mục tiêu" };
export const canUseShop = (role, audience) => role === audience && (role === "STUDENT" || role === "ADMIN");
const localDate = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh", dateStyle: "medium",
});
const number = new Intl.NumberFormat("vi-VN");
export const formatNumber = value => number.format(value);
export const formatShopDate = value => localDate.format(new Date(value));

export function giftAvailability(coins, price, remaining) {
  const affordable = coins >= price;
  return {
    affordable, canRequest: affordable && remaining > 0,
    progress: Math.max(0, Math.min(coins, price)),
  };
}

export const availableDecisions = status => ({
  REQUESTED: ["approve", "reject"], APPROVED: ["fulfill", "reject"],
})[status] ?? [];

export const decisionLabels = { approve: "Duyệt yêu cầu", reject: "Từ chối yêu cầu", fulfill: "Đánh dấu đã trao" };

export function itemDraft(item) {
  return item ? {
    tier: item.tier, title: item.title, description: item.description,
    art: item.emoji ? "emoji" : "icon", emoji: item.emoji ?? "", iconKey: item.iconKey ?? "book",
    priceVnd: String(item.priceVnd), active: item.active, sortOrder: String(item.sortOrder),
  } : {
    tier: "WEEK", title: "", description: "", art: "emoji", emoji: "", iconKey: "book",
    priceVnd: "", active: false, sortOrder: "0",
  };
}

export function validateShopDraft(draft, policy) {
  const errors = {};
  const title = draft.title.trim();
  const description = draft.description.trim();
  const emoji = draft.emoji.trim();
  const priceVnd = Number(draft.priceVnd);
  const sortOrder = Number(draft.sortOrder);
  const bounds = policy.tiers[draft.tier];
  if (!title || title.length > 80) errors.title = "Nhập tên quà từ 1 đến 80 ký tự.";
  if (!description || description.length > 360) errors.description = "Nhập mô tả từ 1 đến 360 ký tự.";
  if (!bounds) errors.tier = "Hãy chọn mức quà.";
  if (!bounds || !/^\d+$/.test(draft.priceVnd) || priceVnd < bounds.minVnd || priceVnd > bounds.maxVnd) {
    errors.priceVnd = "Nhập giá nguyên trong khoảng của mức quà.";
  }
  if (!/^\d+$/.test(draft.sortOrder) || sortOrder > 2147483647) errors.sortOrder = "Nhập số nguyên từ 0 đến 2147483647.";
  if (draft.art === "emoji" && !/^\p{Extended_Pictographic}[\p{Extended_Pictographic}\p{Emoji_Modifier}\uFE0F\u200D]*$/u.test(emoji)) {
    errors.emoji = "Nhập emoji, ví dụ 🎁.";
  }
  if (draft.art === "icon" && !Object.hasOwn(iconLabels, draft.iconKey)) errors.iconKey = "Hãy chọn một biểu tượng.";
  return {
    errors,
    fields: {
      tier: draft.tier, title, description, priceVnd, sortOrder, active: draft.active,
      emoji: draft.art === "emoji" ? emoji : null,
      iconKey: draft.art === "icon" ? draft.iconKey : null,
    },
  };
}
