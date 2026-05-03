import { useState, useMemo } from 'react'
import CodeBlock from '../components/CodeBlock'
import Quiz from '../components/Quiz'
import type { QuizQuestion } from '../components/Quiz'

const CODE = `
// Signature
const memoizedValue = useMemo(() => compute(a, b), [a, b])

// ── Use 1: Cache an expensive calculation ──
const sortedList = useMemo(
  () => [...items].sort((a, b) => a.price - b.price),
  [items]   // only re-sort when items changes
)

// ── Use 2: Stable reference for a derived object passed to a memo() child ──
// Without useMemo, a new object is created every render → child always re-renders
const config = useMemo(() => ({ endpoint: url, retries: 3 }), [url])
<MemoizedChild config={config} />

// ── When NOT to use useMemo ──
// Premature — skip if the computation is trivially fast
const double = n * 2   // no memo needed

// Guideline: profile first; only memoize if the computation is measurably slow
// or if the result is a reference type that causes unnecessary child re-renders
`

const QUESTIONS: QuizQuestion[] = [
  {
    variants: [
      {
        q: 'What does useMemo cache?',
        options: [
          'A function reference between renders',
          'The return value of a factory function between renders',
          'A DOM node reference',
          'The entire component\'s render output',
        ],
        correct: 1,
        explanation: 'useMemo caches the result (return value) of the provided function. It re-runs the function only when dependencies change.',
      },
      {
        q: 'When does useMemo recompute its value?',
        options: [
          'On every render',
          'Never — it computes once and is frozen',
          'When any of its listed dependencies change',
          'Only when the component unmounts and remounts',
        ],
        correct: 2,
        explanation: 'useMemo re-runs the factory only when a dependency changes (Object.is comparison). Otherwise it returns the cached value.',
      },
      {
        q: 'useMemo(() => a + b, [a, b]) — what triggers a recomputation?',
        options: [
          'Any state change in the component',
          'Only when a or b changes',
          'Only when the component re-mounts',
          'When either a or b changes OR when the component parent re-renders',
        ],
        correct: 1,
        explanation: 'useMemo only recomputes when a or b changes. Unrelated state updates do not re-run the factory.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'What is the most common legitimate use case for useMemo?',
        options: [
          'Storing event handler references',
          'Avoiding redundant re-renders caused by an expensive calculation or unstable reference type',
          'Replacing useState for simple values',
          'Preventing useEffect from running',
        ],
        correct: 1,
        explanation: 'useMemo is for (1) expensive computations and (2) stabilizing reference types (objects/arrays) passed to React.memo children.',
      },
      {
        q: 'When should you NOT use useMemo?',
        options: [
          'When sorting a list of 10,000 items',
          'For trivially fast computations like arithmetic — the memoization overhead can cost more than the computation',
          'When the result is used as a prop for a React.memo child',
          'When the computation depends on multiple state values',
        ],
        correct: 1,
        explanation: 'useMemo has overhead (dependency comparison, memory). For cheap operations, skipping it is often faster.',
      },
      {
        q: 'A developer wraps every derived value in useMemo "just in case". What is the problem?',
        options: [
          'useMemo cannot be called conditionally',
          'Overuse adds complexity and memory pressure without measurable performance gains',
          'useMemo values are not accessible inside JSX',
          'React strict mode disables useMemo in development',
        ],
        correct: 1,
        explanation: 'Premature optimization — measure first. Most components are fast enough without memoization.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'You pass a new object literal `{ id: 1, name: "Alice" }` as a prop on every render. The child is wrapped in React.memo. What happens?',
        options: [
          'The child skips re-renders because the values are the same',
          'The child always re-renders because a new object is a new reference',
          'React memo compares object properties deeply, so no re-render',
          'The child re-renders only if id or name actually changed',
        ],
        correct: 1,
        explanation: 'React.memo does a shallow prop comparison. A new object literal is a new reference, so Object.is fails and the child re-renders.',
      },
      {
        q: 'How do you stabilize an object prop so that a React.memo child skips re-renders when values are unchanged?',
        options: [
          'Use useRef to store the object',
          'Use useMemo to return the same object reference when its inputs are unchanged',
          'JSON.stringify the object before passing it',
          'Use useState to store the object',
        ],
        correct: 1,
        explanation: 'useMemo returns the same object reference when deps are unchanged, allowing React.memo\'s shallow comparison to bail out.',
      },
      {
        q: 'A filtered list `items.filter(...)` is passed to a memoized child. Without useMemo, what happens every render?',
        options: [
          'filter() is not re-run since arrays are passed by reference',
          'A new array is created every render, so React.memo\'s shallow comparison always fails',
          'React automatically memoizes array operations',
          'The child only re-renders if the array length changes',
        ],
        correct: 1,
        explanation: 'filter() always returns a new array. Wrap it in useMemo to preserve the same reference when the source data has not changed.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'What is the difference between useMemo and useCallback?',
        options: [
          'useCallback is for objects; useMemo is for functions',
          'useMemo memoizes a computed value; useCallback memoizes a function reference',
          'useCallback can have no dependencies; useMemo always needs deps',
          'useMemo is synchronous; useCallback is asynchronous',
        ],
        correct: 1,
        explanation: 'useCallback(fn, deps) ≡ useMemo(() => fn, deps). useCallback is syntactic sugar for memoizing a function.',
      },
      {
        q: 'useCallback(fn, deps) is equivalent to:',
        options: [
          'useMemo(fn, deps)',
          'useMemo(() => fn, deps)',
          'useEffect(() => fn, deps)',
          'useRef(fn)',
        ],
        correct: 1,
        explanation: 'useCallback returns the memoized function itself; useMemo returns whatever the factory returns. useCallback(() => fn, deps) = useMemo(() => () => fn, deps)... or more precisely useCallback(fn, deps) = useMemo(() => fn, deps).',
      },
      {
        q: 'Which hook would you use to memoize an object, and which for a function?',
        options: [
          'useRef for both',
          'useMemo for objects, useCallback for functions',
          'useState for objects, useMemo for functions',
          'useCallback for both',
        ],
        correct: 1,
        explanation: 'useMemo(() => ({...}), deps) stabilizes objects. useCallback(fn, deps) stabilizes functions. Both prevent new references on every render.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'React may discard useMemo caches in the future (e.g., for memory pressure). What does this mean for your code?',
        options: [
          'useMemo values may become undefined unexpectedly',
          'useMemo is a performance hint, not a semantic guarantee — your code must be correct even if the memo is discarded',
          'You must always fall back to useState when using useMemo',
          'useMemo will throw an error when the cache is cleared',
        ],
        correct: 1,
        explanation: 'React documents that it may clear memoized values. Never use useMemo for logic that must run only once — use useEffect or useRef for that.',
      },
      {
        q: 'useMemo is not appropriate for:',
        options: [
          'Filtering a large list',
          'Producing a side effect that must run exactly once',
          'Stabilizing a config object passed to a child',
          'Sorting a large array',
        ],
        correct: 1,
        explanation: 'useMemo can be re-run at any time by React. For "run once" semantics, use useEffect with [] or useRef.',
      },
      {
        q: 'What is the best way to know if a useMemo optimization is actually helping?',
        options: [
          'If the dependency array has more than one item',
          'Profile with React DevTools Profiler and measure before vs. after',
          'Count the number of dependencies',
          'Check if the factory function has more than 5 lines',
        ],
        correct: 1,
        explanation: 'The React DevTools Profiler shows render times and what caused re-renders. Optimize based on measurement, not intuition.',
      },
    ],
  },
]

function slowDouble(n: number): number {
  let result = 0
  for (let i = 0; i < 100_000_000; i++) {
    result = n * 2
  }
  return result
}

export default function UseMemoExample() {
  const [number, setNumber] = useState(1)
  const [unrelated, setUnrelated] = useState(0)

  const doubled = useMemo(() => slowDouble(number), [number])

  return (
    <div className="hook-section">
      <h2>useMemo</h2>
      <p className="hook-desc">
        Caches the result of an expensive calculation. Only re-computes when
        its dependencies change — skips the work on unrelated re-renders.
      </p>

      <div className="example-block">
        <h3>Expensive calculation (100M iterations)</h3>
        <div className="row">
          <label>Number:</label>
          <input
            type="number"
            value={number}
            onChange={e => setNumber(Number(e.target.value))}
            style={{ width: 80 }}
          />
        </div>
        <p>Doubled: <strong>{doubled}</strong></p>
        <p className="hint">The heavy loop only runs when you change the number above.</p>
      </div>

      <div className="example-block">
        <h3>Unrelated counter (doesn't retrigger memo)</h3>
        <div className="row">
          <button onClick={() => setUnrelated(c => c + 1)}>
            Increment unrelated: {unrelated}
          </button>
        </div>
        <p className="hint">
          Clicking this re-renders the component, but useMemo skips the expensive calculation
          because <code>number</code> didn't change.
        </p>
      </div>

      <div className="code-ref-section">
        <h3 className="section-label">Code Reference</h3>
        <CodeBlock code={CODE} />
      </div>

      <Quiz hookName="useMemo" questions={QUESTIONS} />
    </div>
  )
}
