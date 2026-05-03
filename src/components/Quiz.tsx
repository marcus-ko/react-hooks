import { useState } from 'react'

export interface QVariant {
  q: string
  options: string[]
  correct: number
  explanation: string
}

export interface QuizQuestion {
  variants: QVariant[]
}

interface Props {
  hookName: string
  questions: QuizQuestion[]
}

type Status = 'idle' | 'correct' | 'wrong'

export default function Quiz({ hookName, questions }: Props) {
  const [variantIdx, setVariantIdx] = useState<number[]>(() => questions.map(() => 0))
  const [chosen, setChosen] = useState<(number | null)[]>(() => questions.map(() => null))
  const [status, setStatus] = useState<Status[]>(() => questions.map(() => 'idle'))
  const [totalCorrect, setTotalCorrect] = useState(0)

  function pick(qi: number, oi: number) {
    if (status[qi] !== 'idle') return
    setChosen(prev => { const n = [...prev]; n[qi] = oi; return n })
  }

  function check(qi: number) {
    const sel = chosen[qi]
    if (sel === null) return
    const v = questions[qi].variants[variantIdx[qi]]
    if (sel === v.correct) {
      setStatus(prev => { const n = [...prev]; n[qi] = 'correct'; return n })
      setTotalCorrect(c => c + 1)
      setTimeout(() => {
        setVariantIdx(prev => {
          const n = [...prev]
          n[qi] = (n[qi] + 1) % questions[qi].variants.length
          return n
        })
        setChosen(prev => { const n = [...prev]; n[qi] = null; return n })
        setStatus(prev => { const n = [...prev]; n[qi] = 'idle'; return n })
      }, 1800)
    } else {
      setStatus(prev => { const n = [...prev]; n[qi] = 'wrong'; return n })
    }
  }

  function retry(qi: number) {
    setChosen(prev => { const n = [...prev]; n[qi] = null; return n })
    setStatus(prev => { const n = [...prev]; n[qi] = 'idle'; return n })
  }

  return (
    <div className="quiz-section">
      <div className="quiz-header">
        <h3 className="quiz-title">Interview Quiz — {hookName}</h3>
        <span className="quiz-score">{totalCorrect} correct</span>
      </div>
      <p className="quiz-intro">
        Answer correctly and the question rotates to a fresh variation.
      </p>
      {questions.map((q, qi) => {
        const v = q.variants[variantIdx[qi]]
        const st = status[qi]
        const sel = chosen[qi]
        return (
          <div key={qi} className={`quiz-card quiz-card-${st}`}>
            <p className="quiz-q">
              <span className="quiz-num">{qi + 1}</span>
              {v.q}
            </p>
            <div className="quiz-options">
              {v.options.map((opt, oi) => {
                const isChosen = sel === oi
                const isCorrectOpt = oi === v.correct
                const cls = [
                  'quiz-option',
                  isChosen ? 'quiz-opt-sel' : '',
                  st !== 'idle' && isCorrectOpt ? 'quiz-opt-correct' : '',
                  st === 'wrong' && isChosen && !isCorrectOpt ? 'quiz-opt-wrong' : '',
                ].filter(Boolean).join(' ')
                return (
                  <label key={oi} className={cls}>
                    <input
                      type="radio"
                      name={`${hookName}-q${qi}-v${variantIdx[qi]}`}
                      disabled={st !== 'idle'}
                      checked={isChosen}
                      onChange={() => pick(qi, oi)}
                    />
                    <span className="quiz-opt-letter">{String.fromCharCode(65 + oi)}</span>
                    {opt}
                  </label>
                )
              })}
            </div>
            {st === 'idle' && (
              <button
                className="quiz-check-btn"
                onClick={() => check(qi)}
                disabled={sel === null}
              >
                Check
              </button>
            )}
            {st === 'correct' && (
              <div className="quiz-feedback quiz-feedback-correct">
                ✓ Correct! <em>{v.explanation}</em>
              </div>
            )}
            {st === 'wrong' && (
              <div className="quiz-feedback quiz-feedback-wrong">
                ✗ Not quite —{' '}
                <button className="quiz-retry-btn" onClick={() => retry(qi)}>
                  try again
                </button>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
