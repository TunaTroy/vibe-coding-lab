import { useEffect, useRef, useState } from "react";
import AcademyIcon from "../ui/AcademyIcon";
import { getErrorMessage } from "../../services/api";
import { checkIn, claimMilestone, fetchOutcomesLeaderboard } from "../../services/dashboardService";

export const formatNumber = value => value.toLocaleString("vi-VN");
const num = formatNumber;
const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "UTC", weekday: "long", day: "numeric", month: "long",
});
const date = value => new Date(value + "T00:00:00Z");
const dateLabel = value => dateFormatter.format(date(value));

function duration(seconds) {
  if (!seconds) return "0 phút";
  if (seconds < 60) return seconds + " giây";
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  if (!hours) return minutes + " phút";
  return hours + " giờ" + (remainder ? " " + remainder + " phút" : "");
}

export function Icon({ name, size = 20 }) {
  return <span className="inline-flex shrink-0" style={{ width: size, height: size }}>
    <AcademyIcon name={name} className="h-full w-full" />
  </span>;
}

function BadgeIcon({ icon, tone }) {
  return <span className={"badge-icon " + tone}><Icon name={icon} /></span>;
}

export function Stats({ data, pending, act, openFreeze }) {
  return <section className="stat-grid" aria-label="Tiến độ và phần thưởng">
    <article className="card stat">
      <div className="stat-heading"><BadgeIcon icon="flame" tone="warm" /><h2>Chuỗi hiện tại</h2></div>
      <div className="stat-number">{data.streak.current} <small>ngày</small></div>
      <p className="muted">{data.checkIn.done ? 'Đã điểm danh hôm nay' : data.streak.lastActiveDate === data.today
        ? 'Đã học hôm nay' : 'Học hoặc điểm danh hôm nay'}</p>
    </article>
    <article className="card stat">
      <div className="stat-heading"><BadgeIcon icon="bolt" tone="violet" /><h2>Cấp độ</h2></div>
      <div className="stat-number">{data.level.number} <small>· {num(data.level.xp)} XP</small></div>
      <progress value={data.level.current} max={data.level.goal} aria-label="Tiến độ cấp độ" />
      <p className="muted">Còn {num(data.level.next)} XP để lên cấp</p>
    </article>
    <article className="card stat">
      <div className="stat-heading"><BadgeIcon icon="calendar" tone="green" /><h2>Điểm danh</h2></div>
      <div className="stat-number">+{num(data.checkIn.reward)} <small>Đô la Đạt</small></div>
      <button type="button" className="button check-in compact" disabled={!!pending || data.checkIn.done}
        onClick={() => act('checkIn', checkIn, 'Đã điểm danh và nhận thưởng hôm nay.')}>
        {data.checkIn.done && <Icon name="check" size={16} />}
        {data.checkIn.done ? 'Đã điểm danh' : pending === 'checkIn' ? 'Đang điểm danh…' : 'Điểm danh ngay'}
      </button>
    </article>
    <article className="card stat">
      <div className="stat-heading"><BadgeIcon icon="snow" tone="blue" /><h2>Streak Freeze</h2></div>
      <div className="stat-number">{data.freeze.balance} <small>lượt bảo vệ</small></div>
      <button type="button" className="button secondary compact" disabled={!!pending || data.coins < data.freeze.price}
        onClick={openFreeze}>Mua · {num(data.freeze.price)} <Icon name="coin" size={16} /></button>
      {data.coins < data.freeze.price && <p className="muted">Chưa đủ Đô la Đạt</p>}
    </article>
  </section>
}

export function SectionTitle({ icon, tone, title, subtitle }) {
  return <header className="section-title">
    <BadgeIcon icon={icon} tone={tone} />
    <div><h2>{title}</h2><p className="muted">{subtitle}</p></div>
  </header>
}

export function Activity({ data }) {
  const [chosen, setChosen] = useState(null)
  const { calendar, summary, today } = data
  const selected = calendar.find(day => day.date === (chosen ?? today)) ?? calendar.at(-1)
  const firstDay = (date(calendar[0].date).getUTCDay() + 6) % 7
  const slots = [...Array(firstDay).fill(null), ...calendar]
  const weeks = Array.from({ length: Math.ceil(slots.length / 7) }, (_, index) => slots.slice(index * 7, index * 7 + 7))
  const gridRef = useRef(null)
  const todayRef = useRef(null)

  useEffect(() => {
    if (gridRef.current && todayRef.current) gridRef.current.scrollLeft = gridRef.current.scrollWidth
  }, [today])

  function focusDay(event, index) {
    const offsets = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7 }
    if (!(event.key in offsets)) return
    event.preventDefault()
    const next = calendar[Math.min(calendar.length - 1, Math.max(0, index + offsets[event.key]))]
    setChosen(next.date)
    gridRef.current.querySelector('[data-day="' + next.date + '"]')?.focus()
  }

  return <section className="card detail-card activity" id="lich-hoc">
    <SectionTitle icon="calendar" tone="blue" title="Lịch học" subtitle="Hoạt động trong 90 ngày gần nhất" />
    <div className="calendar-scroll" ref={gridRef}>
      <div className="calendar">
        <div className="calendar-labels" aria-hidden="true">{['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(label => <span key={label}>{label}</span>)}</div>
        <div className="calendar-weeks" role="group" aria-label="Lịch học 90 ngày">
          {weeks.map((week, column) => {
            const labelDay = week.find(day => day && (column === 0 || day.date.endsWith('-01')))
            return <div className="calendar-week" key={column}>
              <span className="month-label" aria-hidden="true">{labelDay ? 'T' + Number(labelDay.date.slice(5, 7)) : ''}</span>
              {week.map((day, row) => {
                if (!day) return <span key={'blank-' + row} />
                const intensity = Math.min(day.attempts, 4)
                const description = [dateLabel(day.date), day.date === today && 'Hôm nay',
                  day.attempts ? day.attempts + ' lượt học' : 'Chưa có lượt học',
                  day.checkedIn && 'Đã điểm danh', day.freezeUsed && 'Đã dùng Freeze'].filter(Boolean).join(', ')
                return <button type="button" key={day.date} ref={day.date === today ? todayRef : null} className="day"
                  data-day={day.date} data-intensity={intensity} data-check-in={day.checkedIn} data-freeze={day.freezeUsed}
                  aria-label={description} title={description} aria-pressed={day.date === selected.date}
                  tabIndex={day.date === selected.date ? 0 : -1}
                  onKeyDown={event => focusDay(event, column * 7 + row - firstDay)}
                  onClick={() => setChosen(day.date)} />
              })}
            </div>
          })}
        </div>
      </div>
    </div>
    <div className="legend">
      <span className="legend-intensity">Ít {[0, 1, 2, 3, 4].map(intensity => <i key={intensity} data-intensity={intensity} />)} Nhiều</span>
      <span><i className="check-dot" /> Điểm danh</span>
      <span><i className="freeze-key" /> Đã dùng Freeze</span>
    </div>
    <div className="day-detail" aria-live="polite">
      <strong>{selected.date === today ? 'Hôm nay' : dateLabel(selected.date)}</strong>
      <span>{[
        selected.attempts ? selected.attempts + ' lượt học · ' + duration(selected.seconds) + ' · ' + num(selected.xp) + ' XP' : 'Chưa có lượt học',
        selected.checkedIn && 'Đã điểm danh',
        selected.freezeUsed && 'Đã dùng Freeze',
      ].filter(Boolean).join(' · ')}</span>
    </div>
    <div className="summary">
      <div><span><Icon name="calendar" size={16} /> Ngày hoạt động</span><strong>{summary.activeDays}<small> / 90</small></strong></div>
      <div><span><Icon name="clock" size={16} /> Thời gian học</span><strong title="Ước tính từ lúc mở đến lúc nộp, tối đa 30 phút mỗi lượt.">{duration(summary.seconds)}</strong></div>
      <div><span><Icon name="flame" size={16} /> Chuỗi dài nhất</span><strong>{summary.longest}<small> ngày</small></strong></div>
    </div>
  </section>
}

function Segmented({ label, options, selected, onChange }) {
  return <div className="segmented" role="group" aria-label={label}>
    {options.map(([key, name]) => <button type="button" key={key} aria-pressed={selected === key}
      onClick={() => onChange(key)}>{name}</button>)}
  </div>
}

const periods = [['week', 'Tuần này'], ['month', 'Tháng này']]
const metrics = [['xp', 'XP'], ['time', 'Thời gian học']]
const milestoneKinds = [['streak', 'Theo chuỗi'], ['level', 'Theo cấp độ']]
const avatarTones = ['violet', 'blue', 'warm', 'green']

export function Ranking({ revision }) {
  const [period, setPeriod] = useState('week')
  const [metric, setMetric] = useState('xp')
  const [result, setResult] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const key = [period, metric, revision, attempt].join(':')
  useEffect(() => {
    let current = true
    fetchOutcomesLeaderboard(period, metric).then(
      ({ players }) => { if (current) setResult({ key, rows: players }) },
      error => { if (current) setResult({ key, error: getErrorMessage(error) }) },
    )
    return () => { current = false }
  }, [key, period, metric])
  const displayed = result?.key === key ? result : null
  return <section className="card detail-card ranking" id="xep-hang">
    <SectionTitle icon="trophy" tone="warm" title="Bảng xếp hạng" subtitle="Thành tích trong gia đình" />
    <div className="ranking-filters">
      <Segmented label="Khoảng thời gian xếp hạng" options={periods} selected={period} onChange={setPeriod} />
      <Segmented label="Tiêu chí xếp hạng" options={metrics} selected={metric} onChange={setMetric} />
    </div>
    <div aria-live="polite" aria-busy={!displayed}>
      {!displayed ? <p className="muted list-state">Đang tải bảng xếp hạng…</p> : displayed.error
        ? <div className="list-state"><p>{displayed.error}</p><button type="button" className="button secondary compact" onClick={() => setAttempt(attempt + 1)}>Thử lại</button></div>
        : displayed.rows.length === 0 ? <p className="muted list-state">Chưa có thành tích trong kỳ này.</p>
        : <ol className="rank-list">
          {displayed.rows.map((row, index) => <li className={row.isCurrentUser ? 'rank-me' : undefined} key={row.rank}>
            <span className={'rank-number' + (index === 0 ? ' first' : '')}>{row.rank}</span>
            <span className={'avatar avatar-rank ' + (row.isCurrentUser ? 'avatar-self' : avatarTones[index % avatarTones.length])}>
              {row.isCurrentUser ? <Icon name="target" size={17} /> : row.name.split(' ').map(part => part[0]).slice(-2).join('')}
            </span>
            <span className="rank-name">{row.name}{row.isCurrentUser && <small>Bạn</small>}</span>
            <strong>{metric === 'xp' ? num(row.value) + ' XP' : duration(row.value)}</strong>
          </li>)}
        </ol>}
    </div>
  </section>
}

export function Milestones({ milestones, pending, act }) {
  const [kind, setKind] = useState('streak')
  return <section className="card detail-card milestones" id="moc-thuong">
    <div className="milestone-heading">
      <SectionTitle icon="medal" tone="violet" title="Mốc thưởng" subtitle="Nhận Đô la Đạt khi chinh phục từng mốc" />
      <Segmented label="Loại mốc thưởng" options={milestoneKinds} selected={kind} onChange={setKind} />
    </div>
    <ul className="milestone-list">
      {milestones.filter(item => item.kind === kind).map(item => <li key={item.id}>
        <BadgeIcon icon={item.status === 'locked' ? 'lock' : 'medal'} tone={item.status === 'locked' ? 'neutral' : 'warm'} />
        <div className="milestone-copy"><strong>{item.title}</strong>
          <p>{item.kind === 'streak' ? 'Chuỗi ' + item.goal + ' ngày' : 'Cấp ' + item.goal} · +{num(item.reward)} Đô la Đạt</p>
          {item.status === 'locked' && <progress aria-label={'Tiến độ ' + item.title} value={item.progress} max={item.goal} />}
        </div>
        {item.status === 'ready'
          ? <button type="button" className="button secondary compact" disabled={!!pending}
              onClick={() => act(item.id, () => claimMilestone(item.id), 'Đã nhận thưởng ' + item.title + '.')}>
              {pending === item.id ? 'Đang nhận…' : 'Nhận thưởng'}
            </button>
          : item.status === 'claimed' ? <span className="claimed"><Icon name="check" size={16} /> Đã nhận</span>
          : <span className="milestone-progress">{item.progress}/{item.goal}</span>}
      </li>)}
    </ul>
  </section>
}
