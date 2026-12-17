type Props = {
  lessonIndex: number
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
        <span>
          课时 {lessonIndex}
        </span>
        <span className="shell-dot">·</span>
        <span>{durationMin} 分钟</span>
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
          上一步
        </button>
        <button type="button" className="shell-btn primary" onClick={onNext}>
          {nextLabel}
        </button>
      </div>
    </footer>
  )
}
