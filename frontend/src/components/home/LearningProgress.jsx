export default function LearningProgress({ levels, tenseCount, loading, error, onRetry }) {
  const stars = levels.reduce((total, level) => total + (Number(level.starsEarned) || 0), 0);
  const learned = levels.filter((level) => level.starsEarned > 0).length;

  return (
    <section className="achievement-panel relative overflow-hidden rounded-3xl border border-line px-5 py-6 sm:px-8 sm:py-7" aria-labelledby="achievement-title">
      <div className="hidden" aria-hidden />
      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-8">
        <div className="flex items-center gap-5 sm:min-w-[225px]">
          <div className="achievement-medal flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-line text-2xl" aria-hidden>★</div>
          <div>
            <p className="text-sm font-semibold text-accent">Thành tích của bạn</p>
            <h2 id="achievement-title" className="mt-1 font-display text-xl font-extrabold text-ink sm:text-2xl">Bộ sưu tập sao</h2>
          </div>
        </div>

        <div className="min-w-0 flex-1">
          {loading ? <p className="text-sm text-muted">Đang tải thành tích...</p> : error ? (
            <div role="alert" className="flex flex-wrap items-center gap-3 text-sm text-muted">
              <span>Chưa tải được thành tích.</span>
              <button type="button" onClick={onRetry} className="min-h-11 font-bold text-accent underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus">Thử lại</button>
            </div>
          ) : levels.length === 0 ? <p className="text-sm text-muted">Chưa có level nào. Hãy xem các bài học hiện có nhé!</p> : <>
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <p className="font-display text-4xl font-extrabold leading-none text-[#795300]">{stars}<span className="ml-1 text-2xl">★</span></p>
              <p className="text-base text-ink">đã kiếm được</p>
            </div>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted">
              <span><strong className="text-ink">{learned}/{levels.length}</strong> level có sao</span>
              {tenseCount !== null && <span><strong className="text-ink">{tenseCount}</strong> thì có trong học viện</span>}
            </div>
            <div className="mt-4 h-2 max-w-xl overflow-hidden rounded-full bg-surface-muted" role="img" aria-label={`${learned} trong ${levels.length} level đã có sao`}>
              <div className="h-full rounded-full bg-training" style={{ width: `${(learned / levels.length) * 100}%` }} />
            </div>
          </>}
        </div>
      </div>
    </section>
  );
}
