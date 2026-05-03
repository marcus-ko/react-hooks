import { useState, useEffect } from 'react'
import CodeBlock from '../components/CodeBlock'
import Quiz from '../components/Quiz'
import type { QuizQuestion } from '../components/Quiz'

const CODE = `
// No dep array — runs after every render
useEffect(() => { document.title = count })

// Empty dep array — runs once on mount, cleanup on unmount
useEffect(() => {
  const sub = subscribe()
  return () => sub.unsubscribe()   // cleanup function
}, [])

// Dep array — re-runs when userId changes
useEffect(() => {
  fetchUser(userId)
}, [userId])

// Safe async data fetching inside useEffect
useEffect(() => {
  let cancelled = false

  async function load() {
    const data = await fetch(url).then(r => r.json())
    if (!cancelled) setData(data)
  }

  load()
  return () => { cancelled = true }   // cancel on dep change or unmount
}, [url])
`

const QUESTIONS: QuizQuestion[] = [
  {
    variants: [
      {
        q: 'When does useEffect run relative to the browser?',
        options: [
          'Before the component renders',
          'Synchronously after DOM updates, before the browser paints',
          'Asynchronously after the browser has painted',
          'On every state change, regardless of the dependency array',
        ],
        correct: 2,
        explanation: 'useEffect fires asynchronously after the browser paints — unlike useLayoutEffect which fires before paint.',
      },
      {
        q: 'What is the key timing difference between useEffect and useLayoutEffect?',
        options: [
          'useLayoutEffect runs on every render; useEffect only on mount',
          'useEffect runs after the browser paints; useLayoutEffect runs before',
          'useEffect is asynchronous; useLayoutEffect is synchronous — but both run after commit',
          'There is no timing difference; useLayoutEffect just reads the DOM',
        ],
        correct: 1,
        explanation: 'useLayoutEffect fires synchronously before the browser paints. useEffect fires after paint.',
      },
      {
        q: 'You read a DOM element\'s dimensions and update state. Which hook avoids a visible flicker?',
        options: ['useEffect', 'useMemo', 'useLayoutEffect', 'useRef'],
        correct: 2,
        explanation: 'useLayoutEffect runs before paint, so the DOM read and setState both happen before the user sees anything.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'What does an empty dependency array [] mean for useEffect?',
        options: [
          'The effect re-runs after every render',
          'The effect runs only on mount and cleanup runs on unmount',
          'The effect never runs',
          'The effect runs only on unmount',
        ],
        correct: 1,
        explanation: 'An empty array means no dependencies — the effect runs once after the first render, and cleanup runs on unmount.',
      },
      {
        q: 'What happens if you completely omit the dependency array from useEffect?',
        options: [
          'The effect runs only once on mount',
          'The effect never runs',
          'The effect runs after every render',
          'React throws a lint error at runtime',
        ],
        correct: 2,
        explanation: 'Without a dependency array the effect runs after every single render — different from [] which runs only once.',
      },
      {
        q: 'You want an effect to re-run whenever userId changes. Which is correct?',
        options: [
          'useEffect(() => { fetch(userId) })',
          'useEffect(() => { fetch(userId) }, [])',
          'useEffect(() => { fetch(userId) }, [userId])',
          'useEffect(() => { fetch(userId) }, userId)',
        ],
        correct: 2,
        explanation: 'List all values from the component scope used inside the effect as dependencies.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'What is the purpose of returning a function from useEffect?',
        options: [
          'To return data to the parent component',
          'To clean up subscriptions or timers before the next effect run or unmount',
          'To delay the next render cycle',
          'To signal that the effect completed successfully',
        ],
        correct: 1,
        explanation: 'The cleanup runs before the next effect fires (dep changed) and on unmount — preventing memory leaks.',
      },
      {
        q: 'When does the cleanup function returned from useEffect run?',
        options: [
          'Only when the component unmounts',
          'Before the component mounts',
          'Before each re-run of the effect and on unmount',
          'After every render regardless of dependencies',
        ],
        correct: 2,
        explanation: 'Cleanup runs both when deps change (before the effect fires again) and when the component unmounts.',
      },
      {
        q: 'An effect sets up setInterval without a cleanup. What is the consequence?',
        options: [
          'The interval stops automatically when the component unmounts',
          'The interval keeps running after unmount, causing a memory leak',
          'React throws an error about unclean effects',
          'The interval pauses and resumes on next mount',
        ],
        correct: 1,
        explanation: 'Without returning () => clearInterval(id), the interval fires indefinitely and may set state on an unmounted component.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'Why can\'t you make the useEffect callback itself async?',
        options: [
          'async functions are not supported inside React',
          'useEffect expects the callback to return a cleanup function or nothing; async returns a Promise',
          'It would cause an infinite render loop',
          'It is only a TypeScript limitation, not a React one',
        ],
        correct: 1,
        explanation: 'An async callback returns a Promise. useEffect would try to call the Promise as a cleanup function, which breaks.',
      },
      {
        q: 'What is the correct pattern for async data fetching inside useEffect?',
        options: [
          'useEffect(async () => { const d = await fetch(url) }, [url])',
          'Define an inner async function and call it immediately inside the effect',
          'Use React\'s built-in useFetch hook',
          'Fetch in the render function before returning JSX',
        ],
        correct: 1,
        explanation: 'Define async function load() {...} inside the effect and call load() — keeps the effect callback synchronous.',
      },
      {
        q: 'What is a race condition in data fetching and how do you fix it in useEffect?',
        options: [
          'Two components fetch simultaneously; fix with useMemo',
          'A slow earlier request resolves after a newer one, setting stale data; fix with a cancelled flag or AbortController',
          'The fetch fires before mount; fix with an empty dep array',
          'React batches fetches by default; no fix is needed',
        ],
        correct: 1,
        explanation: 'Return a cleanup that sets cancelled = true so stale responses are ignored when the dep changes or component unmounts.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'What does the react-hooks/exhaustive-deps ESLint rule enforce?',
        options: [
          'That effects always have a cleanup function',
          'That all values used inside useEffect are listed in the dependency array',
          'That useEffect is never used inside loops or conditions',
          'That async effects are always avoided',
        ],
        correct: 1,
        explanation: 'exhaustive-deps catches missing deps (stale closures) and unnecessary deps (over-running effects).',
      },
      {
        q: 'An effect reads userId from props but userId is NOT in the dep array. What is the risk?',
        options: [
          'Nothing — React always captures the latest value',
          'The effect may use a stale userId from when it was first created',
          'React throws a runtime error about missing deps',
          'The effect re-runs on every props change regardless',
        ],
        correct: 1,
        explanation: 'The dep array controls when the effect re-runs. A missing dep means the effect won\'t re-run when that value changes.',
      },
      {
        q: 'You want an effect to run once but it uses a function from props. What should you do?',
        options: [
          'Omit the function from deps and ignore the lint warning',
          'Wrap the prop function in useCallback in the parent, then include it in deps',
          'Move the function definition inside the effect body',
          'Both B and C are valid approaches',
        ],
        correct: 3,
        explanation: 'Stabilize with useCallback in the parent, or move the function inside the effect to eliminate it as a dep.',
      },
    ],
  },
]

export default function UseEffectExample() {
  const [seconds, setSeconds] = useState(0)
  const [running, setRunning] = useState(false)
  const [windowWidth, setWindowWidth] = useState(window.innerWidth)

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setSeconds(s => s + 1), 1000)
    return () => clearInterval(id)
  }, [running])

  useEffect(() => {
    const handler = () => setWindowWidth(window.innerWidth)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])

  return (
    <div className="hook-section">
      <h2>useEffect</h2>
      <p className="hook-desc">
        Runs side effects after render. The cleanup function prevents memory leaks.
      </p>

      <div className="example-block">
        <h3>Timer (with cleanup)</h3>
        <p className="value">{seconds}s</p>
        <div className="row">
          <button onClick={() => setRunning(r => !r)}>
            {running ? 'Pause' : 'Start'}
          </button>
          <button onClick={() => { setRunning(false); setSeconds(0) }}>Reset</button>
        </div>
        <p className="hint">The interval is cleared when paused — no memory leak.</p>
      </div>

      <div className="example-block">
        <h3>Window resize listener (runs once on mount)</h3>
        <p>Window width: <strong>{windowWidth}px</strong></p>
        <p className="hint">Resize the browser to see it update.</p>
      </div>

      <div className="code-ref-section">
        <h3 className="section-label">Code Reference</h3>
        <CodeBlock code={CODE} />
      </div>

      <Quiz hookName="useEffect" questions={QUESTIONS} />
    </div>
  )
}
