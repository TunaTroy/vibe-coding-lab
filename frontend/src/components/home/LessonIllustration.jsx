// Original vector diagrams; decorative, never answer feedback.
export default function LessonIllustration({ order }) {
  return <svg viewBox="0 0 96 72" className="lesson-illustration" fill="none" aria-hidden="true">
    <rect x="8" y="5" width="80" height="60" rx="12" fill="var(--color-training-soft)" />
    <g stroke="var(--color-training)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      {order === 1 ? <><rect x="23" y="18" width="10" height="10" rx="3" /><path d="M42 23h29M42 43h21" /><rect x="23" y="38" width="10" height="10" rx="3" /></>
        : order === 2 ? <><path d="M22 25h14m25 0h13M22 47h52" /><rect x="42" y="16" width="14" height="19" rx="3" /><path d="M49 20v11" /></>
        : order === 3 ? <><rect x="20" y="18" width="16" height="12" rx="4" /><rect x="60" y="42" width="16" height="12" rx="4" /><path d="M36 24c21 0 5 24 24 24" /><rect x="60" y="18" width="16" height="12" rx="4" /><rect x="20" y="42" width="16" height="12" rx="4" /></>
        : order === 4 ? <><path d="M21 21h18m20 0h16M21 36h8m25 0h21M21 51h33" /><rect x="45" y="15" width="9" height="12" rx="2" /><rect x="35" y="30" width="13" height="12" rx="2" /><rect x="60" y="45" width="15" height="12" rx="2" /></>
        : <><path d="M23 20h50M23 28h35" /><rect x="20" y="40" width="14" height="14" rx="4" /><rect x="41" y="40" width="14" height="14" rx="4" /><rect x="62" y="40" width="14" height="14" rx="4" /></>}
    </g>
  </svg>;
}
