import { apiFetch, getErrorMessage } from "./api";

const student = "/api/shop";
const admin = "/api/admin/shop";

function withQuery(path, parameters) {
  const query = new URLSearchParams(Object.entries(parameters).filter(([, value]) => value != null && value !== ""));
  return query.size ? path + "?" + query : path;
}

export const getShopItems = () => apiFetch(student + "/items");
export const getShopHistory = before => apiFetch(withQuery(student + "/redemptions", { before }));
export const requestShopItem = (item, requestId) => apiFetch(student + "/redemptions", {
  method: "POST", body: { itemId: item.id, itemVersion: item.version, requestId },
});
export const cancelShopRequest = id => apiFetch(student + "/redemptions/" + encodeURIComponent(id) + "/cancel", { method: "POST" });

export const getAdminShopItems = () => apiFetch(admin + "/items");
export const saveShopItem = (fields, item) => item
  ? apiFetch(admin + "/items/" + encodeURIComponent(item.id), {
    method: "PATCH", body: { ...fields, version: item.version },
  })
  : apiFetch(admin + "/items", { method: "POST", body: fields });
export const getShopQueue = (status, before) => apiFetch(withQuery(admin + "/redemptions", { status, before }));
export const getShopSummary = () => apiFetch(admin + "/summary");
export const decideShopRequest = (id, action, reason) => apiFetch(
  admin + "/redemptions/" + encodeURIComponent(id) + "/" + action, {
    method: "POST", body: action === "reject" ? { reason } : undefined,
  },
);

const messages = {
  SHOP_NOT_CONFIGURED: "Cửa hàng đang được chuẩn bị",
  SHOP_ACCOUNT_NOT_FOUND: "Tài khoản không còn hoạt động. Hãy đăng nhập lại.",
  SHOP_FORBIDDEN: "Bạn không có quyền dùng Cửa hàng.",
  SHOP_REQUEST_NOT_FOUND: "Không tìm thấy yêu cầu đổi quà.",
  SHOP_ITEM_NOT_FOUND: "Không tìm thấy quà này.",
  SHOP_ITEM_INACTIVE: "Quà này hiện không nhận yêu cầu.",
  SHOP_OFFER_CHANGED: "Thông tin quà đã đổi. Hãy tải lại và kiểm tra trước khi xác nhận.",
  SHOP_REQUEST_ID_REUSED: "Yêu cầu này đã được ghi nhận với thông tin khác. Hãy mở lịch sử để kiểm tra.",
  SHOP_LIMIT_REACHED: "Bạn đã dùng hết hạn mức của kỳ này.",
  SHOP_INSUFFICIENT_COINS: "Bạn chưa đủ Đô la Đạt để gửi yêu cầu.",
  SHOP_STATUS_CONFLICT: "Trạng thái yêu cầu đã thay đổi. Hãy kiểm tra lại.",
  SHOP_ICON_REQUIRED: "Hãy chọn một emoji hoặc một biểu tượng.",
  SHOP_PRICE_INVALID: "Hãy nhập giá bằng số nguyên dương.",
  SHOP_PRICE_LIMIT: "Giá Đô la Đạt vượt giới hạn.",
  SHOP_OUTSIDE_TIER: "Giá VND nằm ngoài khoảng của mức quà đã chọn.",
  SHOP_TIERS_REQUIRED: "Cần cấu hình đủ bốn mức quà.",
  SHOP_TIER_INVALID: "Cấu hình khoảng giá hoặc hạn mức chưa hợp lệ.",
  SHOP_ACTIVE_ITEM_OUTSIDE_TIER: "Một số quà đang bán nằm ngoài khoảng giá mới.",
};

export function shopErrorMessage(error) {
  if (Object.hasOwn(messages, error?.code)) return messages[error.code];
  if (error?.status === 403) return messages.SHOP_FORBIDDEN;
  if (error?.status === 400) return "Hãy kiểm tra các trường vừa nhập.";
  return getErrorMessage(error);
}
