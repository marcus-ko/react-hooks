import { useState, useTransition, useMemo } from 'react'
import CodeBlock from '../components/CodeBlock'
import Quiz from '../components/Quiz'
import type { QuizQuestion } from '../components/Quiz'

const CODE = `
// useTransition — mark a state update as non-urgent (interruptible)
// Introduced in React 18 concurrent features

const [isPending, startTransition] = useTransition()

// ── Pattern: keep urgent update (input) fast, defer expensive update ──
function SearchPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState(initialResults)
  const [isPending, startTransition] = useTransition()

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    setQuery(e.target.value)             // urgent — input stays responsive

    startTransition(() => {
      setResults(computeResults(e.target.value))  // non-urgent, interruptible
    })
  }

  return (
    <>
      <input value={query} onChange={handleChange} />
      {isPending && <Spinner />}         // show while transition is in flight
      <ResultsList results={results} />
    </>
  )
}

// ── Key rules ──
// The state update inside startTransition MUST be synchronous
// You cannot mark network requests or async operations as transitions directly
// Use useTransition in the component that owns the state
`

const QUESTIONS: QuizQuestion[] = [
  {
    variants: [
      {
        q: 'What does useTransition allow you to do?',
        options: [
          'Animate components when they mount or unmount',
          'Mark a state update as non-urgent so React can keep the UI responsive while computing it',
          'Defer data fetching until the component is visible',
          'Batch multiple setState calls into one re-render',
        ],
        correct: 1,
        explanation: 'startTransition marks updates as lower-priority. React can interrupt them to handle urgent updates (like typing), keeping the UI responsive.',
      },
      {
        q: 'What does useTransition return?',
        options: [
          'A single startTransition function',
          'A [isPending, startTransition] tuple',
          'A { pending, start, cancel } object',
          'A Promise that resolves when the transition completes',
        ],
        correct: 1,
        explanation: 'useTransition returns [isPending, startTransition]. isPending is true while React is still processing the transition.',
      },
      {
        q: 'What is isPending from useTransition?',
        options: [
          'A ref that holds the pending update',
          'A boolean that is true while the transition update is still being computed',
          'The number of pending transitions in the queue',
          'A flag that pauses re-renders while true',
        ],
        correct: 1,
        explanation: 'isPending is true between when you call startTransition and when React finishes applying the resulting state update.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'A user types fast in a search input that filters a huge list. Using useTransition, what happens?',
        options: [
          'The input lags because transitions are slower than normal updates',
          'Each keystroke is urgent — the input updates immediately; the list re-render is deferred and can be interrupted by the next keystroke',
          'The list update is cancelled if the user types again',
          'React batches all keystrokes and updates the list once at the end',
        ],
        correct: 1,
        explanation: 'The input (urgent) stays responsive. React deprioritizes the expensive list re-render — new keystrokes can interrupt and restart it.',
      },
      {
        q: 'Without useTransition, why does a large list filter feel sluggish?',
        options: [
          'React processes all state updates synchronously, blocking the browser from handling new input events until done',
          'Large arrays cannot be rendered in React without virtualization',
          'The filter function is always slow regardless',
          'React batches too aggressively in this scenario',
        ],
        correct: 0,
        explanation: 'By default all updates have equal priority. A slow synchronous re-render blocks the main thread, making subsequent user input feel laggy.',
      },
      {
        q: 'What is a "transition" in React concurrent mode?',
        options: [
          'A CSS animation triggered by a state change',
          'A low-priority state update that React can interrupt and restart when a higher-priority update arrives',
          'A batch of multiple setState calls',
          'A delayed render scheduled with setTimeout',
        ],
        correct: 1,
        explanation: 'Transitions are interruptible renders. React can abandon a transition mid-flight when urgent work arrives, keeping the UI snappy.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'What CANNOT be wrapped in startTransition?',
        options: [
          'A call to setState that filters a large list',
          'Switching between tabs in a UI',
          'An async operation like fetch() — transitions must be synchronous',
          'A call to dispatch() from useReducer',
        ],
        correct: 2,
        explanation: 'startTransition must receive a synchronous function. Async code inside it is not treated as part of the transition.',
      },
      {
        q: 'You write: startTransition(async () => { const data = await fetch(url); setState(data) }). What is wrong?',
        options: [
          'startTransition does not accept arrow functions',
          'The await causes the setState to run outside the transition scope — only synchronous setState calls inside startTransition are marked as transitions',
          'fetch() is not available inside transitions',
          'Nothing — async transitions work fine in React 18',
        ],
        correct: 1,
        explanation: 'Only synchronous state updates at the top level of the startTransition callback are marked as transitions. Awaited code runs outside the transition.',
      },
      {
        q: 'You call setQuery (urgent) and startTransition(() => setResults(...)) in the same handler. Which renders first?',
        options: [
          'setResults — it was called last',
          'setQuery — urgent updates are processed before transition updates',
          'Both render simultaneously in parallel',
          'React picks one at random',
        ],
        correct: 1,
        explanation: 'React processes urgent updates first. setQuery triggers an immediate re-render; setResults is deferred until React has time.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'How does startTransition differ from setTimeout(fn, 0) as a deferral mechanism?',
        options: [
          'They are equivalent — both defer to the next event loop tick',
          'startTransition is React-aware: it tells the scheduler to treat the update as low-priority and interruptible; setTimeout just delays execution',
          'setTimeout defers by exactly 0ms; startTransition defers by 16ms',
          'startTransition works synchronously; setTimeout is always asynchronous',
        ],
        correct: 1,
        explanation: 'setTimeout delays execution but the resulting update still has normal priority. startTransition integrates with React\'s scheduler for true interruptible rendering.',
      },
      {
        q: 'React.startTransition vs useTransition — when would you use React.startTransition (the global version)?',
        options: [
          'React.startTransition is deprecated; always use useTransition',
          'React.startTransition is for use outside React components (e.g., event handlers in plain JS) where you cannot call hooks',
          'React.startTransition provides the isPending flag; useTransition does not',
          'They are identical in all respects',
        ],
        correct: 1,
        explanation: 'React.startTransition works the same as startTransition from useTransition but does not give you the isPending boolean. Use it when hooks are not available.',
      },
      {
        q: 'isPending is true. What should you show the user?',
        options: [
          'An error message — pending means something failed',
          'A loading indicator or visual feedback that stale content is displayed while new content is being prepared',
          'Nothing — isPending is an internal React detail not intended for UI feedback',
          'A disabled state on all interactive elements',
        ],
        correct: 1,
        explanation: 'isPending signals "I asked for new results but they\'re not ready yet." Show a spinner or dim the stale content to indicate work is in progress.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'Where should you call useTransition?',
        options: [
          'In a parent component far above the state',
          'In the component that owns the state being updated inside startTransition',
          'Anywhere — useTransition does not need to be co-located with state',
          'Only in the root App component',
        ],
        correct: 1,
        explanation: 'useTransition must be called in the component that triggers the state update — you need access to both the state setter and the isPending flag.',
      },
      {
        q: 'Can you call multiple setState updates inside a single startTransition call?',
        options: [
          'No — only one setState per startTransition',
          'Yes — all synchronous state updates inside one startTransition are batched as a single low-priority update',
          'Yes, but each is treated as a separate transition',
          'Only if they are for the same piece of state',
        ],
        correct: 1,
        explanation: 'All synchronous state updates inside a single startTransition are grouped into one low-priority render batch.',
      },
      {
        q: 'Which React feature powers useTransition under the hood?',
        options: [
          'React\'s batching system from React 16',
          'Concurrent rendering — React can pause, interrupt, and resume renders',
          'Server-side rendering (SSR)',
          'The React compiler\'s auto-memoization',
        ],
        correct: 1,
        explanation: 'useTransition is a concurrent React feature. It requires React 18+ with a concurrent root (createRoot) to be interruptible.',
      },
    ],
  },
]

const ITEMS = Array.from({ length: 5000 }, (_, i) => `Item ${i + 1}`)

export default function UseTransitionExample() {
  const [query, setQuery] = useState('')
  const [isPending, startTransition] = useTransition()
  const [filterQuery, setFilterQuery] = useState('')

  const filtered = useMemo(
    () => ITEMS.filter(item => item.toLowerCase().includes(filterQuery.toLowerCase())),
    [filterQuery]
  )

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value
    setQuery(val)
    startTransition(() => {
      setFilterQuery(val)
    })
  }

  return (
    <div className="hook-section">
      <h2>useTransition</h2>
      <p className="hook-desc">
        Marks a state update as non-urgent so React can keep the UI responsive.
        The input stays snappy while the expensive list re-render is deferred and
        can be interrupted. React 18+.
      </p>

      <div className="example-block">
        <h3>Filter 5,000 items — input stays responsive</h3>
        <div className="row">
          <input
            value={query}
            onChange={handleChange}
            placeholder="Type to filter..."
            style={{ flex: 1 }}
          />
          {isPending && (
            <span style={{ color: '#cba6f7', fontSize: 13 }}>Updating list…</span>
          )}
        </div>
        <div
          style={{
            height: 180,
            overflowY: 'auto',
            border: '1px solid #e0e0e8',
            borderRadius: 6,
            padding: '8px 12px',
            marginTop: 8,
            opacity: isPending ? 0.6 : 1,
            transition: 'opacity 0.15s',
          }}
        >
          {filtered.slice(0, 100).map(item => (
            <div key={item} style={{ fontSize: 13, padding: '2px 0', borderBottom: '1px solid #f5f5f5' }}>
              {item}
            </div>
          ))}
          {filtered.length > 100 && (
            <div style={{ fontSize: 12, color: '#888', padding: '4px 0' }}>
              …and {filtered.length - 100} more
            </div>
          )}
        </div>
        <p className="hint">
          The input value (urgent) updates on every keystroke.
          The list filter (transition) is deferred — notice the "Updating list…" indicator.
        </p>
      </div>

      <div className="code-ref-section">
        <h3 className="section-label">Code Reference</h3>
        <CodeBlock code={CODE} />
      </div>

      <Quiz hookName="useTransition" questions={QUESTIONS} />
    </div>
  )
}
