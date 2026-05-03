import { useState, useCallback, memo } from 'react'
import CodeBlock from '../components/CodeBlock'
import Quiz from '../components/Quiz'
import type { QuizQuestion } from '../components/Quiz'

const CODE = `
// Signature — memoize a function reference
const stableFn = useCallback(() => doWork(dep), [dep])

// ── Pattern: stable callback for a React.memo child ──
// Without useCallback — new function on every render → Child always re-renders
const handleClick = () => setCount(c => c + 1)       // unstable

// With useCallback — same reference when deps are unchanged → Child bails out
const handleClick = useCallback(
  () => setCount(c => c + 1),
  []     // empty deps: no values from scope, so always stable
)

const Child = memo(({ onClick }: { onClick: () => void }) => {
  console.log('Child rendered')
  return <button onClick={onClick}>Click</button>
})

// ── useCallback ≡ useMemo for functions ──
useCallback(fn, deps)
// is equivalent to:
useMemo(() => fn, deps)

// ── When NOT to use ──
// If the child is NOT wrapped in React.memo, useCallback saves nothing
// Profile first — the memoization itself has a (small) cost
`

const QUESTIONS: QuizQuestion[] = [
  {
    variants: [
      {
        q: 'What does useCallback return?',
        options: [
          'The result of calling the provided function',
          'A memoized function reference that only changes when dependencies change',
          'A boolean indicating whether the function ran',
          'A ref that holds the function',
        ],
        correct: 1,
        explanation: 'useCallback returns the same function reference across renders until a dependency changes — unlike an inline function which is new every render.',
      },
      {
        q: 'const fn = useCallback(() => doWork(a), [a]). When does fn get a new reference?',
        options: [
          'On every render',
          'Never — it is always the same function',
          'Only when a changes',
          'Only when the component unmounts and remounts',
        ],
        correct: 2,
        explanation: 'useCallback returns a new function reference only when a dep in [a] changes (Object.is comparison).',
      },
      {
        q: 'useCallback(fn, deps) is equivalent to which useMemo call?',
        options: [
          'useMemo(fn, deps)',
          'useMemo(() => fn, deps)',
          'useMemo(() => fn(), deps)',
          'useMemo(fn(), deps)',
        ],
        correct: 1,
        explanation: 'useCallback is syntactic sugar: useCallback(fn, deps) === useMemo(() => fn, deps). Both stabilize a reference.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'Why combine useCallback with React.memo?',
        options: [
          'React.memo requires all props to be callbacks',
          'Without a stable callback reference, React.memo\'s shallow prop comparison always fails and the child re-renders every time',
          'They share the same internal cache',
          'React.memo only works when callbacks are memoized',
        ],
        correct: 1,
        explanation: 'React.memo does a shallow comparison of props. A new function reference (even if identical in logic) is always !== the previous one.',
      },
      {
        q: 'A child is wrapped in React.memo. The parent passes an inline `onClick={() => doX()}`. What happens?',
        options: [
          'React.memo detects the function body is the same and skips the re-render',
          'A new function reference is created every render, causing the child to always re-render',
          'React.memo compares function toString() — no re-render if the source is identical',
          'The child re-renders only if doX changes',
        ],
        correct: 1,
        explanation: 'Every render creates a new arrow function with a new reference. React.memo\'s Object.is check fails → child re-renders.',
      },
      {
        q: 'You wrap a callback in useCallback but the child is NOT memoized with React.memo. What is the effect?',
        options: [
          'The child still skips re-renders because of useCallback',
          'No benefit — without React.memo the child re-renders regardless of whether props changed',
          'useCallback is required even without React.memo for correctness',
          'The callback will throw an error without React.memo',
        ],
        correct: 1,
        explanation: 'useCallback only helps when the consumer skips renders based on prop identity — i.e., React.memo or PureComponent.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'useCallback(() => doSomething(), []) has an empty dep array. What does this mean?',
        options: [
          'The function is re-created on every render',
          'The function reference is stable for the entire lifetime of the component',
          'The function is only called once',
          'The function is disposed of after the first call',
        ],
        correct: 1,
        explanation: 'An empty dep array means no dependencies — the same function instance is returned for every render of this component.',
      },
      {
        q: 'A memoized callback captures a stale value because a dep was omitted. What is this called?',
        options: [
          'An infinite loop',
          'A stale closure — the function closes over an old snapshot of the variable',
          'A reference leak',
          'A dead zone error',
        ],
        correct: 1,
        explanation: 'When deps are incomplete, the callback captures an old value from when it was last created. The exhaustive-deps lint rule catches this.',
      },
      {
        q: 'To avoid stale closures in useCallback while keeping a stable reference, you can:',
        options: [
          'Use useMemo instead',
          'Store the latest value in a ref and read ref.current inside the callback',
          'Add all used values to deps and accept the new reference',
          'Both B and C are valid approaches',
        ],
        correct: 3,
        explanation: 'The "ref trick" gives a fully stable reference with always-fresh values. Adding all deps gives correctness at the cost of occasional new references.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'When should you NOT bother with useCallback?',
        options: [
          'When passing a callback to a React.memo child',
          'When the function is passed as a dep to another hook',
          'When the child renders without React.memo — the memoization overhead buys nothing',
          'When the function has no dependencies',
        ],
        correct: 2,
        explanation: 'useCallback is an optimization. Without React.memo on the child, there is nothing to prevent re-renders — so useCallback is wasted effort.',
      },
      {
        q: 'A junior dev wraps every function in the codebase in useCallback. What is the problem?',
        options: [
          'useCallback can only be used at the top level of a component',
          'The memoization overhead (closure allocation, dep comparison) exceeds the savings for cheap components',
          'useCallback cannot be nested in other hooks',
          'Functions inside useCallback cannot access component state',
        ],
        correct: 1,
        explanation: 'Indiscriminate useCallback is slower and harder to read than no memoization. Only memoize where there is a measurable benefit.',
      },
      {
        q: 'When is useCallback useful outside of the React.memo pattern?',
        options: [
          'It has no other use case',
          'When passing a callback as a dep to useEffect or another hook — a stable reference prevents unintended re-runs',
          'When the function is called inside a setTimeout',
          'When the function is declared outside the component',
        ],
        correct: 1,
        explanation: 'If a function is listed as a dep in useEffect([callback]), an unstable callback causes the effect to re-run every render.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'What is the performance impact of React.memo on a component?',
        options: [
          'It makes the component render twice — once to compare, once to render',
          'It skips re-rendering if all props are shallowly equal to the previous render',
          'It prevents the component from ever re-rendering',
          'It caches the DOM output of the component',
        ],
        correct: 1,
        explanation: 'React.memo does a shallow comparison of all props before each render. If they are the same, the previous render output is reused.',
      },
      {
        q: 'React.memo uses ___ to compare props by default.',
        options: [
          'Deep (recursive) equality',
          'JSON.stringify',
          'Shallow equality (Object.is for each prop)',
          '=== on the entire props object',
        ],
        correct: 2,
        explanation: 'React.memo performs a shallow comparison — each prop is compared with Object.is. You can provide a custom comparator as a second argument.',
      },
      {
        q: 'You provide a custom comparator to React.memo: memo(Component, (prev, next) => prev.id === next.id). What does this do?',
        options: [
          'Re-renders only when id changes, ignoring all other props',
          'Throws an error — custom comparators are not supported',
          'Makes the component a PureComponent equivalent',
          'Causes an infinite render loop',
        ],
        correct: 0,
        explanation: 'The second arg receives prevProps and nextProps. Return true to skip re-render, false to allow it. Useful when you only care about specific props.',
      },
    ],
  },
]

const MemoButton = memo(({ label, onClick }: { label: string; onClick: () => void }) => {
  console.log(`Rendering: ${label}`)
  return <button onClick={onClick}>{label}</button>
})

export default function UseCallbackExample() {
  const [countA, setCountA] = useState(0)
  const [countB, setCountB] = useState(0)

  const incrementA = () => setCountA(c => c + 1)
  const incrementB = useCallback(() => setCountB(c => c + 1), [])

  return (
    <div className="hook-section">
      <h2>useCallback</h2>
      <p className="hook-desc">
        Returns a stable (memoized) function reference. Useful when passing
        callbacks to child components wrapped in <code>React.memo</code> to
        prevent unnecessary re-renders.
      </p>

      <div className="example-block">
        <h3>Without useCallback</h3>
        <p>Count A: <strong>{countA}</strong></p>
        <MemoButton label="Increment A (no useCallback)" onClick={incrementA} />
        <p className="hint">
          Every render creates a new <code>incrementA</code> function →{' '}
          Button always re-renders (check the console).
        </p>
      </div>

      <div className="example-block">
        <h3>With useCallback</h3>
        <p>Count B: <strong>{countB}</strong></p>
        <MemoButton label="Increment B (useCallback)" onClick={incrementB} />
        <p className="hint">
          <code>incrementB</code> is the same reference across renders →{' '}
          Button skips re-render when other state changes.
        </p>
      </div>

      <p className="hint" style={{ marginTop: 12 }}>
        Open the browser console and click each button to see the difference.
      </p>

      <div className="code-ref-section">
        <h3 className="section-label">Code Reference</h3>
        <CodeBlock code={CODE} />
      </div>

      <Quiz hookName="useCallback" questions={QUESTIONS} />
    </div>
  )
}
