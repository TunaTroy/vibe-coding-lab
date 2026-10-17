import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import PageShell from "../components/layout/PageShell";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Reveal from "../components/ui/Reveal";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../services/api";
import { fetchJourney } from "../services/bossService";
import { fetchCompletedLevelAttempts } from "../services/levelService";
import BossJourneyNode from "../components/boss/BossJourneyNode";
import AcademyIcon from "../components/ui/AcademyIcon";
import LessonIllustration from "../components/home/LessonIllustration";
import LevelRewardNote from "../components/home/LevelRewardNote";
import { lessonLabels, nextJourneyNode } from "../components/home/journeyPresentation";

/* The server orders LEVEL and BOSS nodes and supplies every unlock state. */


function MiniStar({ filled }) {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill={filled ? "var(--color-gold)" : "none"}
      stroke={filled ? "var(--color-gold-deep)" : "var(--color-muted)"}
      strokeWidth="1.6"
      strokeLinejoin="round"
    >
      <path d="M12 2l2.9 6.26L21.5 9.3l-4.75 4.4 1.15 6.8L12 17.3l-5.9 3.2 1.15-6.8L2.5 9.3l6.6-1.04L12 2z" />
    </svg>
  );
}

export default function LevelSelectPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { tenseId = "" } = useParams();
  const [journey, setJourney] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [retryKey, setRetryKey] = useState(0);
  const [completedAttempts, setCompletedAttempts] = useState([]);

  useEffect(() => {
    if (!tenseId) return undefined;
    let mounted = true;
    setLoading(true);
    setError("");
    setJourney(null);
    setCompletedAttempts([]);
    fetchJourney(tenseId)
      .then((res) => mounted && setJourney(res))
      .catch((err) => mounted && setError(getErrorMessage(err)))
      .finally(() => mounted && setLoading(false));
    fetchCompletedLevelAttempts(tenseId)
      .then((res) => mounted && setCompletedAttempts(Array.isArray(res) ? res : []))
      .catch(() => { /* Journey remains usable when history is unavailable. */ });
    return () => {
      mounted = false;
    };
  }, [tenseId, retryKey]);

  if (!user) return null;

  const nodes = journey?.nodes ?? [];
  const levels = nodes.filter((node) => node.type === "LEVEL");
  const totalStars = levels.reduce((sum, l) => sum + l.starsEarned, 0);
  const totalPossible = levels.length * 3;
  const tenseName = journey?.tense?.name ?? "";
  const nextNode = nextJourneyNode(nodes);
  const passedCount = levels.filter((level) => level.passed).length;

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <PageShell user={user} onLogout={handleLogout} active="levels">
      <div className="journey-page">
        <Link to="/tenses" className="journey-back">← Chọn thì khác</Link>
        <section className="journey-header" aria-labelledby="journey-title">
          <div className="min-w-0">
            <p className="academy-eyebrow"><AcademyIcon name="flag" /> Lộ trình học tập</p>
            <h1 id="journey-title">{tenseName || "Chọn Level"}</h1>
            {!loading && !error && levels.length > 0 && <>
              <p className="journey-progress-label">{passedCount}/{levels.length} Level đã vượt <span>· {totalStars}/{totalPossible} sao</span></p>
              <div className="journey-progress" role="img" aria-label={passedCount + " trên " + levels.length + " Level đã vượt"}><span style={{ width: (passedCount / levels.length) * 100 + "%" }} /></div>
              <p className="journey-next-copy">{nextNode ? <><strong>Bài tiếp theo:</strong> {nextNode.type === "BOSS" ? "Boss · " : "Level " + nextNode.order + " · "}{nextNode.name}</> : "Em có thể luyện lại các bài đã mở để củng cố kiến thức."}</p>
            </>}
          </div>
          <img className="journey-coach" src="/images/academy-captain-coach.png" width="1024" height="1536" alt="" aria-hidden="true" />
        </section>

        {error && <div role="alert" className="journey-message journey-message--error"><p>{error}</p><Button variant="secondary" size="sm" onClick={() => setRetryKey((key) => key + 1)}>Thử lại</Button></div>}
        {loading && <p className="journey-message" role="status">Đang tải danh sách level...</p>}
        {!loading && !error && nodes.length === 0 && <Card className="p-8 text-center"><p className="text-muted">Chương này chưa có level nào.</p><Button variant="secondary" className="mt-5" onClick={() => navigate("/tenses")}>← Chọn thì khác</Button></Card>}

        {!loading && !error && nodes.length > 0 && <>
          <div className="journey-section-heading"><h2>Các bài luyện tập</h2><span>Theo thứ tự từ Level đến Boss</span></div>
          <div className="journey-grid">
            {nodes.map((level, i) => {
              if (level.type === "BOSS") return <BossJourneyNode key={level.id} boss={level} isNext={nextNode?.id === level.id} />;
              const state = !level.unlocked ? "locked" : level.passed ? "completed" : nextNode?.id === level.id ? "next" : "available";
              const perfectAttempt = completedAttempts.find((attempt) => attempt.levelId === level.id && attempt.score === 100);
              const previous = nodes[i - 1];
              const lockedMessage = previous?.type === "BOSS" ? "Vượt Boss " + previous.name + " để mở khóa" : level.order > 1 ? "Vượt Level " + (level.order - 1) + " để mở khóa" : "Bài học chưa mở khóa";
              return (
                <Reveal key={level.id} delay={Math.min(i * 90, 450)}>
                  <Card className={"journey-level journey-level--" + state} data-level-state={state}>
                    <div className="journey-level__top">
                      <span className="journey-level__number">Level <strong>{level.order}</strong></span>
                      <span className={"journey-state journey-state--" + state}><AcademyIcon name={state === "completed" ? "check" : state === "locked" ? "lock" : "flag"} />{state === "completed" ? "Đã hoàn thành" : state === "next" ? "Bài tiếp theo" : state === "locked" ? "Chưa mở" : "Đã mở"}</span>
                    </div>
                    <div className="journey-level__lesson">
                      <LessonIllustration order={level.order} />
                      {lessonLabels[level.order] && <p className="journey-level__type">{lessonLabels[level.order]}</p>}
                    </div>
                    <h3>{level.name}</h3>
                    <div className="journey-level__stars" aria-label={level.starsEarned + "/3 sao"}>
                      <span className="flex gap-1">{[0, 1, 2].map((s) => <MiniStar key={s} filled={s < level.starsEarned} />)}</span>
                      <span>{level.starsEarned}/3 sao</span>
                    </div>
                    <div className="journey-level__action">
                      {level.unlocked ? <Button variant={state === "next" ? "primary" : "secondary"} className="w-full" onClick={() => navigate(`/play/${level.id}`, { state: { tenseId } })}>{level.passed ? "Luyện lại" : "Bắt đầu"}<AcademyIcon name="arrow" /></Button>
                        : <p className="journey-level__locked"><AcademyIcon name="lock" />{lockedMessage}</p>}
                    </div>
                    <LevelRewardNote attemptId={perfectAttempt?.id} />
                    {completedAttempts.some((attempt) => attempt.levelId === level.id) && (
                      <details className="journey-history">
                        <summary>Xem bài đã làm</summary>
                        <div className="mt-3 flex flex-col gap-2">
                          {completedAttempts.filter((attempt) => attempt.levelId === level.id).slice(0, 5).map((attempt) => (
                            <button key={attempt.id} type="button" onClick={() => navigate(`/play/${level.id}/review/${attempt.id}`, { state: { tenseId } })} className="journey-history__attempt">
                              {new Date(attempt.completedAt).toLocaleDateString("vi-VN")} · {attempt.score} điểm
                            </button>
                          ))}
                        </div>
                      </details>
                    )}
                  </Card>
                </Reveal>
              );
            })}
          </div>
          <p className="journey-reward-rule"><AcademyIcon name="coin" /><span><strong>Coin chinh phục</strong> dành cho lần perfect đầu tiên đủ điều kiện. Luyện lại không tự cộng thêm Coin; xem kết quả đã làm để biết phần thưởng đã nhận.</span></p>
        </>}
      </div>
    </PageShell>
  );
}
