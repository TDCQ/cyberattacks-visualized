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
  lang: 'zh' | 'en'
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
  lang,
}: Props) {
  return (
    <footer className="shell-bottom">
      <div className="shell-bottom-meta">
        <span className="shell-bottom-icon" aria-hidden>
          ▤
        </span>
        <div className="shell-bottom-text">
          <span className="meta">
            {lang === 'zh'
              ? `第 ${lessonIndex} 课，共 ${lessonTotal} 课 · ⏱ ${durationMin} 分钟`
              : `Lesson ${lessonIndex} of ${lessonTotal} · ⏱ ${durationMin} min`}
          </span>
          <span className="title">{lessonTitle}</span>
        </div>
      </div>

      <div className="shell-step-pills" role="tablist" aria-label={lang === 'zh' ? '本课步骤' : 'Lesson steps'}>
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
          {lang === 'zh' ? '‹ 上一步' : '‹ Previous'}
        </button>
        <button type="button" className="shell-btn primary" onClick={onNext}>
          {nextLabel} ›
        </button>
      </div>
    </footer>
  )
}
