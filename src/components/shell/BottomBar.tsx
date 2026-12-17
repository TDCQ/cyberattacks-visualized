type Props = {
  lessonIndex: number
  lessonTotal: number
  lessonTitle: string
  durationMin: number
  stepCount: number
  stepIndex: number
  onStep: (index: number) => void
  onPrev: () => void
  onNext: () => void
  canPrev: boolean
  nextLabel: string
}

export function BottomBar({
  lessonIndex,
  lessonTotal,
  lessonTitle,
  durationMin,
  stepCount,
  stepIndex,
  onStep,
  onPrev,
  onNext,
  canPrev,
  nextLabel,
}: Props) {
  return (
    <footer className="shell-bottom">
      <div className="shell-bottom-meta">
        <span className="shell-bottom-icon" aria-hidden>
          ▤
        </span>
        <div className="shell-bottom-text">
          <span className="meta">
            第 {lessonIndex} 课，共 {lessonTotal} 课 · ⏱ {durationMin} 分钟
          </span>
          <span className="title">{lessonTitle}</span>
        </div>
      </div>

      <div className="shell-step-pills" role="tablist" aria-label="本课步骤">
        {Array.from({ length: stepCount }, (_, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            aria-selected={i === stepIndex}
            className={`shell-pill ${i === stepIndex ? 'is-active' : ''} ${i < stepIndex ? 'is-done' : ''}`}
            onClick={() => onStep(i)}
          >
            {i + 1}
          </button>
        ))}
      </div>

      <div className="shell-bottom-actions">
        <button type="button" className="shell-btn ghost" onClick={onPrev} disabled={!canPrev}>
          ‹ 上一步
        </button>
        <button type="button" className="shell-btn primary" onClick={onNext}>
          {nextLabel} ›
        </button>
      </div>
    </footer>
  )
}
