import { useEffect, useState } from "react";
import { fetchLevelAttempt } from "../../services/levelService";
import { coinReasonText } from "../../services/coinReason";

export default function LevelRewardNote({ attemptId }) {
  const [outcome, setOutcome] = useState(null);
  useEffect(() => {
    let active = true;
    setOutcome(null);
    if (attemptId) fetchLevelAttempt(attemptId)
      .then((attempt) => { if (active && attempt.status === "COMPLETED") setOutcome({ id: attemptId, result: attempt.result }); })
      .catch(() => { /* Keep history usable; never invent a reward state. */ });
    return () => { active = false; };
  }, [attemptId]);
  if (!attemptId) return null;
  const result = outcome?.id === attemptId ? outcome.result : null;
  return <p className="level-reward-note">{result
    ? result.coinReason === "FIRST_PERFECT" && result.coinAwarded > 0
      ? `Đã nhận ${result.coinAwarded} Coin ở lượt perfect này.`
      : coinReasonText(result.coinReason, result.coinAwarded ?? 0)
    : "Đã có kết quả perfect. Xem bài đã làm để kiểm tra thưởng Coin."}</p>;
}
