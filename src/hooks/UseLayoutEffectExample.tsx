import { useState, useRef, useLayoutEffect } from 'react'
import CodeBlock from '../components/CodeBlock'
import Quiz from '../components/Quiz'
import type { QuizQuestion } from '../components/Quiz'

const CODE = `
// Fires synchronously after DOM mutations, before the browser paints
// Signature is identical to useEffect
useLayoutEffect(() => {
  // Read layout, update state — no flicker because paint hasn't happened yet
  const { width, height } = ref.current!.getBoundingClientRect()
  setSize({ width: Math.round(width), height: Math.round(height) })
}, [dep])   // same dep array semantics as useEffect

// ── vs useEffect timing ──
//  useLayoutEffect  → commit → [your code] → browser paint
//  useEffect        → commit → browser paint → [your code]

// ── When to use useLayoutEffect ──
// ✓ Reading DOM dimensions before paint (to avoid flicker)
// ✓ Synchronously repositioning a tooltip/popover
// ✗ Data fetching, subscriptions — use useEffect instead

// ── SSR warning ──
// useLayoutEffect cannot run on the server (no DOM).
// React will warn if it is used in a server-rendered component.
// Prefer useEffect, or conditionally use useLayoutEffect only on the client.
`

const QUESTIONS: QuizQuestion[] = [
  {
    variants: [
      {
        q: 'When does useLayoutEffect run relative to the browser paint?',
        options: [
          'After the browser paints, same as useEffect',
          'Before the browser paints — synchronously after DOM mutations are applied',
          'Before the component renders',
          'On the next animation frame after render',
        ],
        correct: 1,
        explanation: 'useLayoutEffect fires synchronously after React updates the DOM but before the browser has a chance to paint those changes.',
      },
      {
        q: 'What is the correct order of events for useLayoutEffect?',
        options: [
          'Render → useEffect → DOM update → useLayoutEffect → Paint',
          'Render → DOM update → useLayoutEffect → Paint → useEffect',
          'Render → useLayoutEffect → DOM update → useEffect → Paint',
          'Render → DOM update → Paint → useLayoutEffect → useEffect',
        ],
        correct: 1,
        explanation: 'React commits DOM → useLayoutEffect fires → browser paints → useEffect fires.',
      },
      {
        q: 'A user would see a flash if you read DOM dimensions in useEffect and update state. Why does useLayoutEffect fix this?',
        options: [
          'useLayoutEffect prevents the component from re-rendering',
          'useLayoutEffect fires before paint, so the DOM update and state change happen in a single visual frame',
          'useLayoutEffect runs faster because it is synchronous',
          'useLayoutEffect batches all DOM reads automatically',
        ],
        correct: 1,
        explanation: 'With useLayoutEffect, the state update (e.g., repositioning a tooltip) happens before the user sees anything — no visible intermediate state.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'When should you choose useLayoutEffect over useEffect?',
        options: [
          'Always — useLayoutEffect is strictly better',
          'When your effect reads DOM layout (dimensions, scroll position) and updates state to avoid a visible flicker',
          'When your effect performs data fetching',
          'When you want the effect to run more than once',
        ],
        correct: 1,
        explanation: 'useLayoutEffect is specifically for DOM measurement → state update patterns where the intermediate state must not be painted.',
      },
      {
        q: 'Which of the following is the correct use case for useLayoutEffect?',
        options: [
          'Fetching user data on mount',
          'Setting up a WebSocket subscription',
          'Measuring the rendered size of an element to position an overlay',
          'Persisting state to localStorage',
        ],
        correct: 2,
        explanation: 'DOM measurement + immediate state update to prevent flicker is the canonical useLayoutEffect use case.',
      },
      {
        q: 'You have a tooltip that should appear below an element but needs the element\'s height. Which hook?',
        options: [
          'useEffect — simpler and sufficient',
          'useLayoutEffect — reads layout before paint to position correctly',
          'useRef — refs already hold dimension info',
          'useMemo — cache the height calculation',
        ],
        correct: 1,
        explanation: 'With useEffect the tooltip might flash to the wrong position first. useLayoutEffect repositions it before the user sees anything.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'What warning does React emit when useLayoutEffect is used in a server-rendered component?',
        options: [
          '"useLayoutEffect is deprecated in React 18"',
          '"useLayoutEffect does nothing on the server because there is no DOM"',
          '"useLayoutEffect cannot be used in async components"',
          '"useLayoutEffect must have a cleanup function"',
        ],
        correct: 1,
        explanation: 'The server has no DOM, so useLayoutEffect cannot run. React warns and suggests useEffect or using the hook conditionally on the client.',
      },
      {
        q: 'How can you safely use useLayoutEffect in a component that is also server-rendered?',
        options: [
          'Pass an empty dep array — this skips the server',
          'Use a useIsomorphicLayoutEffect pattern that falls back to useEffect on the server',
          'Wrap it in try/catch',
          'There is no safe way — you must use useEffect instead',
        ],
        correct: 1,
        explanation: 'Many libraries define: const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect.',
      },
      {
        q: 'In a Next.js server component, using useLayoutEffect will:',
        options: [
          'Work fine — Next.js polyfills useLayoutEffect',
          'Cause a React warning and potentially a hydration mismatch',
          'Run on the server before sending HTML to the client',
          'Be silently ignored with no warning',
        ],
        correct: 1,
        explanation: 'useLayoutEffect is a client-only hook. Using it in a server component triggers a React warning about server/client mismatch.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'useLayoutEffect fires synchronously. What is the risk of heavy work inside it?',
        options: [
          'It causes an infinite re-render loop',
          'It blocks the browser from painting, causing a janky user experience',
          'It runs before state is initialized',
          'React will skip it if it takes too long',
        ],
        correct: 1,
        explanation: 'Because useLayoutEffect blocks paint, expensive work (sorting, complex calculations) should live in useEffect instead.',
      },
      {
        q: 'You need to animate an element immediately after it is inserted into the DOM, before the user sees it in its initial position. Which hook?',
        options: [
          'useEffect — animation timing is not affected by paint',
          'useLayoutEffect — fires before paint so you can set the starting state',
          'useMemo — cache the animation values',
          'useRef — refs run before rendering',
        ],
        correct: 1,
        explanation: 'Setting the initial animation state in useLayoutEffect ensures the element is never seen at its "wrong" starting position.',
      },
      {
        q: 'The cleanup function in useLayoutEffect runs:',
        options: [
          'Only when the component unmounts',
          'Before each re-run of the effect and on unmount — same timing rules as useEffect cleanup',
          'After the browser paints',
          'Before the effect runs on every render',
        ],
        correct: 1,
        explanation: 'Cleanup semantics are identical to useEffect — runs before the next effect execution and on unmount.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'Both useEffect and useLayoutEffect accept the same arguments. What is the primary reason to reach for useEffect by default?',
        options: [
          'useEffect is newer and replaces useLayoutEffect',
          'useEffect does not block paint, keeping the app more responsive',
          'useEffect runs before the DOM is updated',
          'useEffect is required for async operations',
        ],
        correct: 1,
        explanation: 'useEffect is non-blocking — the browser can paint before effects run. This keeps the UI responsive. Only use useLayoutEffect when you specifically need to block paint.',
      },
      {
        q: 'Which statement about useLayoutEffect is FALSE?',
        options: [
          'It runs synchronously before the browser paints',
          'It can prevent visual flickering when reading DOM layout',
          'It can be used safely in server-rendered apps without any workaround',
          'Its cleanup runs before the next effect execution',
        ],
        correct: 2,
        explanation: 'useLayoutEffect cannot run on the server — there is no DOM. It requires the useIsomorphicLayoutEffect workaround for SSR apps.',
      },
      {
        q: 'What does "synchronous" mean in the context of useLayoutEffect?',
        options: [
          'It runs before useState is initialized',
          'It runs in the same JavaScript call stack as the DOM commit — the browser cannot paint until it finishes',
          'It has no asynchronous equivalent',
          'It blocks network requests',
        ],
        correct: 1,
        explanation: 'React calls useLayoutEffect in the same synchronous pass as the DOM commit. The browser event loop cannot paint until the effect and any resulting state updates are processed.',
      },
    ],
  },
]

export default function UseLayoutEffectExample() {
  const boxRef = useRef<HTMLDivElement>(null)
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 })
  const [text, setText] = useState('Resize me by changing the text below!')

  useLayoutEffect(() => {
    if (!boxRef.current) return
    const { width, height } = boxRef.current.getBoundingClientRect()
    setDimensions({ width: Math.round(width), height: Math.round(height) })
  }, [text])

  return (
    <div className="hook-section">
      <h2>useLayoutEffect</h2>
      <p className="hook-desc">
        Like <code>useEffect</code> but fires <em>synchronously</em> after DOM
        updates, before the browser paints. Use it when you need to read layout
        and update state to avoid visual flickering.
      </p>

      <div className="example-block">
        <h3>Measure a DOM element after every render</h3>
        <div ref={boxRef} className="measured-box">
          {text}
        </div>
        <p>
          Width: <strong>{dimensions.width}px</strong> &nbsp;|&nbsp;
          Height: <strong>{dimensions.height}px</strong>
        </p>
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          rows={3}
          style={{ width: '100%', marginTop: 8 }}
        />
        <p className="hint">
          Edit the text above to resize the box and see dimensions update instantly.
        </p>
      </div>

      <div className="example-block">
        <h3>useEffect vs useLayoutEffect</h3>
        <table className="comparison-table">
          <thead>
            <tr><th>useEffect</th><th>useLayoutEffect</th></tr>
          </thead>
          <tbody>
            <tr>
              <td>Runs after browser paints</td>
              <td>Runs before browser paints</td>
            </tr>
            <tr>
              <td>Async — may cause flicker</td>
              <td>Sync — no flicker</td>
            </tr>
            <tr>
              <td>Use for data fetching, subscriptions</td>
              <td>Use for DOM measurements</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="code-ref-section">
        <h3 className="section-label">Code Reference</h3>
        <CodeBlock code={CODE} />
      </div>

      <Quiz hookName="useLayoutEffect" questions={QUESTIONS} />
    </div>
  )
}
