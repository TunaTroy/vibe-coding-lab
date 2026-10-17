import { useEffect, useState } from "react";
import Button from "../ui/Button";
import AcademyIcon from "../ui/AcademyIcon";
import { fetchJourney } from "../../services/bossService";
import { nextJourneyNode } from "./journeyPresentation";

export default function StudyModeCard({ onStart, tenses, loading, error, earnedStars }) {
  const [suggestion, setSuggestion] = useState(null);
  const [pending, setPending] = useState(true);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    setSuggestion(null); setFailed(false); setPending(true);
    if (loading || error) { setPending(loading); return () => { active = false; }; }
    async function findJourney() {
      let first = null;
      try {
        for (const tense of [...tenses].filter((t) => t.isUnlocked).sort((a, b) => a.order - b.order)) {
          const journey = await fetchJourney(tense.id);
          if (!active) return;
          const next = nextJourneyNode(journey.nodes);
          if (!first && journey.nodes?.length) first = { tense, next: null };
          if (next) { setSuggestion({ tense, next }); return; }
        }
        if (active) setSuggestion(first);
      } catch { if (active) setFailed(true); }
      finally { if (active) setPending(false); }
    }
    findJourney();
    return () => { active = false; };
  }, [tenses, loading, error]);
  const busy = loading || pending;
  const next = suggestion?.next;
  return (
    <section className="training-hero" aria-labelledby="home-hero-title" aria-busy={busy}>
      <div className="training-hero__copy">
        <p className="academy-eyebrow"><AcademyIcon name="flag" /> Sảnh học viện</p>
        <h1 id="home-hero-title">Tiếp tục luyện tập</h1>
        <p className="training-hero__lead">Từng bài học nhỏ. Tự tin hơn mỗi lần vào sân.</p>
        <div className="training-hero__lesson" role="status">
          {busy ? <p>Đang tìm bài học tiếp theo...</p> : error || failed ? <p>Chưa tải được lộ trình. Em có thể mở danh sách thì để thử lại.</p> : suggestion ? <>
            <p className="text-sm text-muted">{suggestion.tense.name} · {next ? next.type === "BOSS" ? "Thử thách tiếp theo" : "Level " + next.order + " tiếp theo" : "Ôn lại hành trình"}</p>
            <h2>{next?.name || "Em đã vượt các bài đang mở trong hành trình này."}</h2>
          </> : <p>Khám phá các thì tiếng Anh đang có trong học viện.</p>}
        </div>
        <Button size="lg" onClick={() => onStart(suggestion?.tense.id)} className="training-hero__cta">
          {suggestion ? "Vào lộ trình" : "Chọn bài học"}<AcademyIcon name="arrow" />
        </Button>
        {earnedStars !== null && <p className="training-hero__stars"><AcademyIcon name="star" /> {earnedStars} sao đã tích lũy</p>}
      </div>
      <div className="training-hero__art" aria-hidden="true">
        <div className="training-hero__pitch" />
        <img src="/images/academy-captain-welcome.png" width="1254" height="1254" alt="" fetchpriority="high" />
        <span className="training-hero__caption">Cùng nhau tiến bộ</span>
      </div>
    </section>
  );
}
