export function coinReasonText(reason, earned) {
  switch (reason) {
    case 'FIRST_PERFECT': return `Lần đầu đạt 10/10: nhận ${earned} Coin chinh phục.`;
    case 'ALREADY_CLAIMED': return 'Bạn đã nhận Coin chinh phục của màn này rồi. Chơi lại không nhận thêm Coin.';
    case 'LEGACY_PERFECT': return 'Bạn đã đạt 10/10 trước khi áp dụng phần thưởng này; không cộng Coin lần nữa.';
    case 'TEACHING_FALLBACK': return 'Chế độ luyện tập chưa có ngân hàng câu hỏi được duyệt nên không thưởng Coin.';
    case 'LEGACY_REWARD': return 'Coin này đã được trao theo quy tắc cũ.';
    default: return 'Cần đạt đúng 10/10 để nhận Coin chinh phục lần đầu.';
  }
}
