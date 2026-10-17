import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { displayName } from "../components/layout/PageShell";
import LeaderboardWidget from "../components/home/LeaderboardWidget";
import LearningProgress from "../components/home/LearningProgress";
import StudyModeCard from "../components/home/StudyModeCard";
import UpcomingFeatures from "../components/home/UpcomingFeatures";
import AcademyIcon from "../components/ui/AcademyIcon";
import { useAuth } from "../hooks/useAuth";
import { fetchLeaderboard } from "../services/leaderboardService";
import { fetchAllLevels, fetchAllTenses } from "../services/levelService";

export default function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [levels, setLevels] = useState([]);
  const [tenses, setTenses] = useState([]);
  const [players, setPlayers] = useState([]);
  const [levelLoading, setLevelLoading] = useState(true);
  const [tenseLoading, setTenseLoading] = useState(true);
  const [leaderboardLoading, setLeaderboardLoading] = useState(true);
  const [levelError, setLevelError] = useState(false);
  const [tenseError, setTenseError] = useState(false);
  const [leaderboardError, setLeaderboardError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLevelLoading(true);
    setTenseLoading(true);
    setLeaderboardLoading(true);
    setLevelError(false);
    setTenseError(false);
    setLeaderboardError("");

    fetchAllLevels()
      .then((data) => { if (active) setLevels(data.levels); })
      .catch(() => { if (active) setLevelError(true); })
      .finally(() => { if (active) setLevelLoading(false); });

    fetchAllTenses()
      .then((data) => { if (active) setTenses(data.tenses); })
      .catch(() => { if (active) setTenseError(true); })
      .finally(() => { if (active) setTenseLoading(false); });

    fetchLeaderboard()
      .then((data) => { if (active) setPlayers(data.players); })
      .catch(() => { if (active) setLeaderboardError("Chưa tải được bảng xếp hạng. Hãy thử lại sau nhé."); })
      .finally(() => { if (active) setLeaderboardLoading(false); });

    return () => { active = false; };
  }, [retryKey]);

  if (!user) return null;

  return (
    <div className="home-lobby mx-auto max-w-[1200px] space-y-6">
      <div className="flex items-end justify-between gap-4 px-1">
        <div className="min-w-0">
          <p className="text-sm text-muted">Chào mừng trở lại học viện</p>
          <p className="mt-1 break-words font-display text-xl font-bold text-ink">Xin chào, {displayName(user)}!</p>
        </div>
      </div>

      <StudyModeCard
        onStart={(tenseId) => navigate(tenseId ? `/tenses/${tenseId}/levels` : "/tenses")}
        tenses={tenses}
        loading={tenseLoading}
        error={tenseError}
        earnedStars={levelLoading || levelError ? null : levels.reduce((total, level) => total + (Number(level.starsEarned) || 0), 0)}
      />

      <div className="home-learning-grid">
        <LearningProgress levels={levels} tenseCount={tenseLoading || tenseError ? null : tenses.length} loading={levelLoading} error={levelError} onRetry={() => setRetryKey((key) => key + 1)} />
        <section className="academy-card home-curriculum" aria-labelledby="curriculum-title">
          <div className="flex flex-wrap items-center justify-between gap-2"><h2 id="curriculum-title">Nội dung luyện tập</h2><Link to="/tenses" className="text-sm font-semibold text-accent">Xem các thì →</Link></div>
          {tenseLoading ? <p className="text-sm text-muted">Đang tải bài học...</p> : tenseError ? <p className="text-sm text-muted">Chưa tải được nội dung. Mở danh sách thì để thử lại.</p> : tenses.length === 0 ? <p className="text-sm text-muted">Chưa có thì nào. Nội dung đang được chuẩn bị.</p> : <div className="home-curriculum__list">{tenses.map((tense) => tense.isUnlocked
            ? <Link key={tense.id} to={`/tenses/${tense.id}/levels`} className="home-course"><AcademyIcon name="book" /><span>{tense.name}<small>Vào lộ trình</small></span><AcademyIcon name="arrow" /></Link>
            : <div key={tense.id} className="home-course home-course--locked"><AcademyIcon name="lock" /><span>{tense.name}<small>Vượt Boss của thì trước để mở</small></span></div>)}</div>}
        </section>
      </div>

      <LeaderboardWidget players={players} loading={leaderboardLoading} error={leaderboardError} onRetry={() => setRetryKey((key) => key + 1)} />

      <UpcomingFeatures />
    </div>
  );
}
