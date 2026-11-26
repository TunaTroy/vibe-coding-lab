import { useEffect, useRef, useState } from "react";

import { getErrorMessage } from "../../services/api";
import { buyStreakFreeze, clearFreezePurchaseId, fetchDashboard, getFreezePurchaseId } from "../../services/dashboardService";
import { Activity, formatNumber, Milestones, Ranking, SectionTitle, Stats } from "./OutcomesSections";
import "./outcomes.css";

export default function OutcomesDashboard({ userId, onBalance }) {
  const [data, setData] = useState(null);
  const [retry, setRetry] = useState(0);
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState(null);
  const [pending, setPending] = useState("");
  const action = useRef(false);
  const mounted = useRef(false);
  const errorRef = useRef(null);
  const dialog = useRef(null);
  const purchaseId = useRef(null);
  const buyError = useRef(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      onBalance(null);
    };
  }, [onBalance]);

  useEffect(() => {
    let active = true;
    fetchDashboard().then(snapshot => {
      if (!active) return;
      setData(snapshot);
      onBalance(snapshot.coins);
    }).catch(error => {
      if (active) setLoadError(getErrorMessage(error));
    });
    return () => { active = false; };
  }, [retry, onBalance]);

  useEffect(() => {
    if (notice?.id === "freeze") buyError.current?.focus();
    else if (notice?.error) errorRef.current?.scrollIntoView({ block: "nearest" });
  }, [notice]);

  async function act(id, operation, message) {
    if (action.current) return false;
    action.current = true;
    setPending(id);
    setNotice(null);
    try {
      const { changed, dashboard } = await operation();
      if (!mounted.current) return false;
      setData(dashboard);
      onBalance(dashboard.coins);
      setNotice({ message: changed ? message : "Thao tác này đã được ghi nhận." });
      return true;
    } catch (error) {
      if (mounted.current) setNotice({ message: getErrorMessage(error), error: true, id });
      return false;
    } finally {
      action.current = false;
      if (mounted.current) setPending("");
    }
  }

  function showFreeze() {
    if (!purchaseId.current) purchaseId.current = getFreezePurchaseId(userId);
    setNotice(null);
    dialog.current.showModal();
  }

  async function confirmFreeze(event) {
    event.preventDefault();
    const succeeded = await act("freeze", () => buyStreakFreeze(purchaseId.current), "Đã mua 1 lượt Streak Freeze.");
    if (!succeeded) return;
    clearFreezePurchaseId(userId, purchaseId.current);
    purchaseId.current = null;
    dialog.current.close();
  }

  if (loadError) return <div className="card detail-card" role="alert">
    <p>{loadError}</p>
    <button type="button" className="button secondary mt-2" onClick={() => {
      setLoadError("");
      setRetry(key => key + 1);
    }}>Thử lại</button>
  </div>;

  if (!data) return <p className="card detail-card" role="status">Đang tải tiến độ học tập…</p>;

  return <>
    {notice && notice.id !== "freeze" && <p className="outcomes-notice" role={notice.error ? "alert" : "status"} ref={errorRef}>{notice.message}</p>}
    <Stats data={data} pending={pending} act={act} openFreeze={showFreeze} />
    <div className="dashboard-grid">
      <Activity data={data} />
      <Ranking />
    </div>
    <Milestones milestones={data.milestones} pending={pending} act={act} />
    <dialog className="card freeze-dialog" ref={dialog} aria-labelledby="freeze-title"
      onCancel={event => { if (action.current) event.preventDefault(); }}>
      <form onSubmit={confirmFreeze}>
        <SectionTitle icon="snow" tone="blue" title={<span id="freeze-title">Mua Streak Freeze</span>}
          subtitle="Giữ chuỗi nếu bạn quay lại học hoặc điểm danh sau khi bỏ lỡ một ngày." />
        <p>Giá <strong>{formatNumber(data.freeze.price)} Đô la Đạt</strong> mỗi lượt.</p>
        {notice?.id === "freeze" && <p className="outcomes-notice" role="alert" tabIndex={-1} ref={buyError}>{notice.message}</p>}
        <div className="dialog-actions">
          <button type="button" className="button secondary" autoFocus disabled={!!pending} onClick={() => dialog.current.close()}>Đóng</button>
          <button type="submit" className="button primary" disabled={!!pending || data.coins < data.freeze.price}>
            {pending === "freeze" ? "Đang mua…" : "Xác nhận mua"}
          </button>
        </div>
      </form>
    </dialog>
  </>;
}
