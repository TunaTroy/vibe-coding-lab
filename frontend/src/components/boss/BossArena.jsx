import BossCharacter from "./BossCharacter";
import BattleFeedback from "./BattleFeedback";
import BattleHUD from "./BattleHUD";
import BattleQuestion from "./BattleQuestion";
import BrandLogo from "../ui/BrandLogo";

export default function BossArena({ boss, attempt, question, selected, onSelect, onConfirm, feedback, feedbackReady, onContinue, submitting, error, hp, pose, effect, combo }) {
  return (
    <main className="battle-arena">
      <div className={`battle-stage ${effect === "attack" ? "battle-stage--counter" : ""}`}>
        <div className="battle-stage__stands" aria-hidden />
        <div className="battle-stage__lamp battle-stage__lamp--left" aria-hidden />
        <div className="battle-stage__lamp battle-stage__lamp--right" aria-hidden />
        <div className="battle-stage__beam battle-stage__beam--left" aria-hidden />
        <div className="battle-stage__beam battle-stage__beam--right" aria-hidden />
        <div className="battle-stage__pitch" aria-hidden><span className="battle-stage__center-circle" /></div>
        <BattleHUD name={boss.name} hp={hp} questionNumber={question.position} totalQuestions={attempt.totalQuestions} combo={combo} lowHp={hp <= 30} />
        <div className="battle-stage__platform" aria-hidden />
        <div className="battle-stage__guardian"><BossCharacter pose={pose} /></div>
        <div className="battle-stage__brand" aria-hidden><BrandLogo className="h-16 w-16" /><span>HỌC VIỆN</span></div>
        <BattleFeedback mode={effect} feedback={feedback} />
      </div>
      <BattleQuestion question={question} selected={selected} onSelect={onSelect} onConfirm={onConfirm} feedback={feedback} feedbackReady={feedbackReady} onContinue={onContinue} submitting={submitting} error={error} />
    </main>
  );
}
