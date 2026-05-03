import { useState, useDeferredValue, useMemo } from 'react'
import CodeBlock from '../components/CodeBlock'
import Quiz from '../components/Quiz'
import type { QuizQuestion } from '../components/Quiz'

const CODE = `
// useDeferredValue — defer a value to keep the UI responsive
// Introduced in React 18 concurrent features

const deferredQuery = useDeferredValue(query)
// query  updates immediately (urgent)
// deferredQuery trails behind — React defers its re-render

// ── Pair with useMemo to avoid re-computing until deferredValue changes ──
const results = useMemo(
  () => items.filter(i => i.name.includes(deferredQuery)),
  [deferredQuery, items]
)

// ── Detect staleness to show a loading indicator ──
const isStale = query !== deferredQuery
return (
  <div style={{ opacity: isStale ? 0.5 : 1, transition: 'opacity 0.2s' }}>
    {results.map(r => <Item key={r.id} data={r} />)}
  </div>
)

// ── useTransition vs useDeferredValue ──
// useTransition  → you own the state and can wrap the setState
// useDeferredValue → you receive a value (e.g., from a prop or context)
//                    and cannot control how it is set
`

const QUESTIONS: QuizQuestion[] = [
  {
    variants: [
      {
        q: 'What does useDeferredValue do?',
        options: [
          'It prevents a value from ever updating',
          'It returns a deferred copy of a value that lags behind the latest value, letting React deprioritize renders that depend on it',
          'It memoizes a value between renders',
          'It delays a state update by a fixed number of milliseconds',
        ],
        correct: 1,
        explanation: 'useDeferredValue accepts a value and returns a version that React may delay updating — the deferred value trails the real one during transitions.',
      },
      {
        q: 'When is the deferred value equal to the latest value?',
        options: [
          'Never — it is always one render behind',
          'Only on the initial render',
          'When React is not busy — it catches up as soon as there is no higher-priority work',
          'When you pass an empty dep array',
        ],
        correct: 2,
        explanation: 'React updates the deferred value as soon as it has spare capacity. During heavy rendering, it may briefly trail the real value.',
      },
      {
        q: 'useDeferredValue(query) — on the very first render, what does it return?',
        options: [
          'undefined',
          'The initial value of query — there is no previous value to defer to',
          'null',
          'An empty string regardless of query',
        ],
        correct: 1,
        explanation: 'On the first render, the deferred value is the same as the passed value — there is nothing to defer from yet.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'What is the key difference between useDeferredValue and useTransition?',
        options: [
          'useDeferredValue is faster; useTransition is for animations',
          'useTransition wraps a setState you control; useDeferredValue defers a value you receive (e.g., a prop) that you cannot control',
          'useDeferredValue provides an isPending flag; useTransition does not',
          'useTransition works with async updates; useDeferredValue only works with strings',
        ],
        correct: 1,
        explanation: 'Use useTransition when you own the state setter. Use useDeferredValue when the value comes from outside (prop, context) and you cannot wrap its source.',
      },
      {
        q: 'You receive a search query as a prop and need to filter a large list without blocking the input. Which hook?',
        options: [
          'useTransition — it is more powerful',
          'useDeferredValue — you cannot wrap the prop setter in startTransition since you do not own it',
          'useMemo — just memoize the filter',
          'useEffect — defer via a state update',
        ],
        correct: 1,
        explanation: 'When the value comes from a prop (owned by a parent), useDeferredValue is the right tool. useTransition requires owning the setState.',
      },
      {
        q: 'Both useTransition and useDeferredValue achieve similar results. When would you prefer useDeferredValue?',
        options: [
          'When you want an isPending flag',
          'When the value originates from a prop, context, or external source you cannot wrap in startTransition',
          'When you need to defer a network request',
          'When working with class components',
        ],
        correct: 1,
        explanation: 'If you own the state, useTransition gives you more control (isPending). If you only receive the value, useDeferredValue is the only option.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'How do you detect that the deferred value is stale (hasn\'t caught up yet)?',
        options: [
          'Check if deferredValue === null',
          'Compare the original value and the deferred value: const isStale = value !== deferredValue',
          'Use the isPending flag from useDeferredValue',
          'useDeferredValue does not expose staleness information',
        ],
        correct: 1,
        explanation: 'If value !== deferredValue, the deferred version has not caught up. Use this to dim stale results or show a loading indicator.',
      },
      {
        q: 'The deferred value is stale. What is a good UX pattern to signal this to the user?',
        options: [
          'Unmount the component until the deferred value catches up',
          'Reduce the opacity of the content showing the stale data to indicate it is being refreshed',
          'Show an error boundary',
          'Block the input until the value catches up',
        ],
        correct: 1,
        explanation: 'Dimming stale content (opacity: isStale ? 0.5 : 1) keeps the UI usable while signalling that fresher results are on the way.',
      },
      {
        q: 'You render expensive child components with the deferred value. Why is this better than rendering with the live value?',
        options: [
          'The deferred value is already memoized by React',
          'The expensive children re-render with the deferred value while the current view stays interactive — no blocking',
          'Deferred values skip reconciliation entirely',
          'It prevents the children from ever re-rendering',
        ],
        correct: 1,
        explanation: 'React renders the deferred update at low priority in the background. The existing (stale) UI stays interactive until the new render is ready.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'Why combine useDeferredValue with useMemo?',
        options: [
          'They are unrelated — no benefit to combining them',
          'useMemo ensures the expensive computation only re-runs when deferredValue changes, not on every render',
          'useMemo is required to make useDeferredValue work',
          'useMemo cancels the deferred render if deps are unchanged',
        ],
        correct: 1,
        explanation: 'Without useMemo, the expensive calculation runs on every render even when deferredValue hasn\'t changed yet. Pairing them means it only recomputes when the deferred value finally updates.',
      },
      {
        q: 'useDeferredValue without useMemo still defers the render. What is the downside?',
        options: [
          'The deferred value will never update',
          'The expensive computation still runs on every render (not just when the deferred value changes), wasting work',
          'React throws a warning about missing memoization',
          'There is no downside — useMemo is optional',
        ],
        correct: 1,
        explanation: 'Without useMemo, the computation runs on every render regardless of whether the deferred value changed. useMemo makes the optimization complete.',
      },
      {
        q: 'The correct pairing is: const filtered = useMemo(() => filter(deferredQuery), [___, items]). What goes in the blank?',
        options: ['query', 'deferredQuery', 'undefined', 'null'],
        correct: 1,
        explanation: 'Use deferredQuery in both the computation and the dep array — so filtered only re-runs when the deferred value (not the live query) changes.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'useDeferredValue is only effective in which type of React root?',
        options: [
          'Legacy root created with ReactDOM.render()',
          'Concurrent root created with ReactDOM.createRoot()',
          'Both — the hook works identically in either root',
          'Server-side rendering only',
        ],
        correct: 1,
        explanation: 'Concurrent features (useTransition, useDeferredValue, Suspense with transitions) require a concurrent root via createRoot. In a legacy root the value is deferred synchronously, which has no effect.',
      },
      {
        q: 'How does useDeferredValue relate to Suspense?',
        options: [
          'They are unrelated features',
          'useDeferredValue can keep the previous Suspense content visible while new content is loading, preventing a fallback flash',
          'useDeferredValue replaces Suspense for data fetching',
          'useDeferredValue can only be used inside a Suspense boundary',
        ],
        correct: 1,
        explanation: 'If the new render triggered by deferredValue suspends, React can show the previous (stale) non-suspended content rather than flashing to a Suspense fallback.',
      },
      {
        q: 'Does useDeferredValue add a fixed time delay (like debounce)?',
        options: [
          'Yes — it delays by 250ms by default',
          'No — it defers until React has spare rendering capacity, which could be immediate or after many frames depending on load',
          'Yes, but you can configure the delay',
          'It uses requestAnimationFrame to delay exactly one frame',
        ],
        correct: 1,
        explanation: 'useDeferredValue is not time-based. It is priority-based — React processes it when it has no higher-priority work. It is not a debounce.',
      },
    ],
  },
]

const ITEMS = Array.from({ length: 5000 }, (_, i) => `Result ${i + 1}`)

export default function UseDeferredValueExample() {
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)

  const isStale = query !== deferredQuery

  const filtered = useMemo(
    () => ITEMS.filter(item => item.toLowerCase().includes(deferredQuery.toLowerCase())),
    [deferredQuery]
  )

  return (
    <div className="hook-section">
      <h2>useDeferredValue</h2>
      <p className="hook-desc">
        Returns a deferred copy of a value that trails the latest version.
        React renders components using the deferred value at low priority,
        keeping the rest of the UI responsive. React 18+.
      </p>

      <div className="example-block">
        <h3>Filter 5,000 items — stale list dims while updating</h3>
        <div className="row">
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Type to filter..."
            style={{ flex: 1 }}
          />
          {isStale && (
            <span style={{ color: '#cba6f7', fontSize: 13 }}>Updating…</span>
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
            opacity: isStale ? 0.5 : 1,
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
          The input updates immediately (live value). The list re-renders with
          the deferred value — it dims while stale. No isPending flag needed.
        </p>
        <div style={{ marginTop: 8, fontSize: 12 }}>
          <span style={{ marginRight: 16 }}>Live query: <code style={{ background: '#f0eeff', padding: '1px 6px', borderRadius: 4 }}>{JSON.stringify(query)}</code></span>
          <span>Deferred: <code style={{ background: isStale ? '#fff3cd' : '#f0eeff', padding: '1px 6px', borderRadius: 4 }}>{JSON.stringify(deferredQuery)}</code></span>
        </div>
      </div>

      <div className="code-ref-section">
        <h3 className="section-label">Code Reference</h3>
        <CodeBlock code={CODE} />
      </div>

      <Quiz hookName="useDeferredValue" questions={QUESTIONS} />
    </div>
  )
}
