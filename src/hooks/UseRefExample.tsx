import { useRef, useState, useEffect } from 'react'
import CodeBlock from '../components/CodeBlock'
import Quiz from '../components/Quiz'
import type { QuizQuestion } from '../components/Quiz'

const CODE = `
// ── Use 1: DOM ref ──
const inputRef = useRef<HTMLInputElement>(null)
<input ref={inputRef} />
inputRef.current?.focus()        // imperative DOM access

// ── Use 2: Mutable value (no re-render when changed) ──
const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
timerRef.current = setInterval(tick, 1000)
clearInterval(timerRef.current!)

// ── Pattern: track previous value ──
const prevCount = useRef(count)
useEffect(() => {
  prevCount.current = count   // update ref after render; does NOT re-render
}, [count])
// prevCount.current holds the value from the previous render

// ── Key rule ──
// Changing ref.current NEVER causes a re-render.
// Reading ref.current during render may produce inconsistent results.
`

const QUESTIONS: QuizQuestion[] = [
  {
    variants: [
      {
        q: 'What are the two primary use cases for useRef?',
        options: [
          'Caching computed values and managing subscriptions',
          'Accessing DOM elements imperatively and storing mutable values that persist without causing re-renders',
          'Sharing state between components and persisting state across page refreshes',
          'Replacing useState and managing side effects',
        ],
        correct: 1,
        explanation: 'useRef holds a { current } object that persists across renders. It is used for DOM access and for mutable values that should not trigger re-renders.',
      },
      {
        q: 'When you attach a ref to a JSX element via `ref={myRef}`, what does myRef.current hold after mount?',
        options: [
          'The component\'s state object',
          'The underlying DOM node',
          'A copy of the element\'s props',
          'null, until the next render',
        ],
        correct: 1,
        explanation: 'After mounting, React sets ref.current to the DOM node. It is set back to null when the element unmounts.',
      },
      {
        q: 'What type does useRef<HTMLInputElement>(null) have for its current property?',
        options: [
          'HTMLInputElement',
          'HTMLInputElement | null',
          'null',
          'Ref<HTMLInputElement>',
        ],
        correct: 1,
        explanation: 'The initial value is null (before mount), so TypeScript types current as HTMLInputElement | null. Use optional chaining: ref.current?.focus().',
      },
    ],
  },
  {
    variants: [
      {
        q: 'What is the key difference between useRef and useState?',
        options: [
          'useRef can only hold DOM nodes; useState can hold any value',
          'Updating ref.current does NOT cause a re-render; calling setState always does',
          'useRef is synchronous; useState is asynchronous',
          'useRef persists across renders; useState resets on every render',
        ],
        correct: 1,
        explanation: 'Changing ref.current is a plain property assignment — React is unaware of it and will not re-render.',
      },
      {
        q: 'You store a render count in a ref: `renderCount.current += 1`. What happens to the UI?',
        options: [
          'The component re-renders to show the new count',
          'Nothing — changing ref.current does not trigger a re-render',
          'React throws an error about side effects in render',
          'The change is batched with other state updates',
        ],
        correct: 1,
        explanation: 'Refs are plain mutable objects. React does not track changes to ref.current, so no re-render occurs.',
      },
      {
        q: 'When is it appropriate to use useRef instead of useState to store a value?',
        options: [
          'When you need the value to appear in the UI',
          'When the value changes frequently and you never need the component to re-render because of it',
          'When you want the value to reset on every render',
          'When sharing the value between sibling components',
        ],
        correct: 1,
        explanation: 'Timer IDs, previous values, abort controllers, and focus state are examples of values that should live in a ref — not state.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'Why is it safe to read ref.current inside a useEffect but potentially unsafe to read it during render?',
        options: [
          'useEffect has access to the global scope; render does not',
          'React may call the render function multiple times (concurrent mode) — a ref read during render can be inconsistent. Effects run once per commit.',
          'Refs are not initialized until after the first effect runs',
          'There is no difference; both are safe',
        ],
        correct: 1,
        explanation: 'In concurrent React, render can be called multiple times. Side-reading a ref during render can produce inconsistent snapshots.',
      },
      {
        q: 'You need to store a setInterval ID to clear it later. Which is best — useRef or useState?',
        options: [
          'useState — so the component re-renders when the timer changes',
          'useRef — the ID is an implementation detail that should not cause re-renders',
          'Both are equivalent for this purpose',
          'A module-level variable outside the component',
        ],
        correct: 1,
        explanation: 'Timer IDs do not affect the UI — store them in a ref to avoid unnecessary re-renders.',
      },
      {
        q: 'What does useRef(initialValue) return?',
        options: [
          'The initialValue directly',
          'An object { current: initialValue } that persists across renders',
          'A [value, setValue] tuple',
          'A frozen object with a read-only current property',
        ],
        correct: 1,
        explanation: 'useRef always returns the same { current } object. You mutate current directly; the object reference itself never changes.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'How do you track the previous value of a prop or state using useRef?',
        options: [
          'Read ref.current before calling useState',
          'Store the current value in a ref inside useEffect; the ref will hold last render\'s value during the current render',
          'Pass the ref as a dependency to useMemo',
          'React provides a built-in usePrevious hook for this',
        ],
        correct: 1,
        explanation: 'During render, ref.current still holds the previous value. The effect (which runs after render) then updates ref.current to the new value.',
      },
      {
        q: 'After a render where count changed from 3 to 5, when does prevRef.current get updated to 5?',
        options: [
          'Before the render that shows 5',
          'Synchronously during the render',
          'Inside useEffect after the render that shows 5 completes',
          'On the next user interaction',
        ],
        correct: 2,
        explanation: 'The effect runs after the render. So during the render that shows count=5, prevRef.current is still 3. After the effect, it becomes 5.',
      },
      {
        q: 'A custom usePrevious hook returns the value from the last render. It uses:',
        options: [
          'useState with a second argument',
          'useMemo with an empty dep array',
          'useRef updated in useEffect after each render',
          'useCallback with no deps',
        ],
        correct: 2,
        explanation: 'The pattern: const ref = useRef(val); useEffect(() => { ref.current = val }); return ref.current.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'When should you NOT use useRef?',
        options: [
          'When storing a timer ID',
          'When you need the value to appear in the rendered output and update the UI',
          'When making an imperative API call on a DOM node',
          'When tracking a previous value',
        ],
        correct: 1,
        explanation: 'If a value change needs to update the UI, use useState. Refs do not trigger re-renders, so the UI would be stale.',
      },
      {
        q: 'What anti-pattern does this code exhibit? `if (ref.current) { ref.current.style.color = "red" }` in the render function.',
        options: [
          'None — imperative DOM manipulation in render is fine',
          'Mutating the DOM during render can conflict with React\'s own DOM updates and is a side effect in render',
          'ref.current is always null during render',
          'Inline styles should use useState instead',
        ],
        correct: 1,
        explanation: 'DOM mutations are side effects. They belong in useEffect or event handlers — not in the render body.',
      },
      {
        q: 'You call ref.current = newValue during render (not in an effect). What can go wrong?',
        options: [
          'React resets ref.current after each render',
          'In concurrent mode, React may call render multiple times before committing — multiple mutations can happen unpredictably',
          'Nothing; this is safe since refs bypass React\'s reconciler',
          'The value is lost because refs are re-created each render',
        ],
        correct: 1,
        explanation: 'Render must be pure. Mutating a ref during render is a side effect that can execute multiple times in concurrent React.',
      },
    ],
  },
]

export default function UseRefExample() {
  const inputRef = useRef<HTMLInputElement>(null)
  const renderCount = useRef(0)
  const [text, setText] = useState('')
  const [prev, setPrev] = useState('')

  renderCount.current += 1

  useEffect(() => {
    setPrev(text)
  }, [text])

  return (
    <div className="hook-section">
      <h2>useRef</h2>
      <p className="hook-desc">
        Two main uses: (1) directly access a DOM element, (2) store a mutable
        value that persists across renders without causing a re-render.
      </p>

      <div className="example-block">
        <h3>DOM ref — focus an input</h3>
        <div className="row">
          <input ref={inputRef} placeholder="Click the button to focus me" />
          <button onClick={() => inputRef.current?.focus()}>Focus input</button>
        </div>
      </div>

      <div className="example-block">
        <h3>Mutable ref — render counter</h3>
        <p>This component has rendered <strong>{renderCount.current}</strong> time(s).</p>
        <p className="hint">renderCount is a ref — updating it does NOT cause a re-render.</p>
      </div>

      <div className="example-block">
        <h3>Tracking previous value</h3>
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Type something..."
        />
        <p>Current: <strong>{text || '—'}</strong></p>
        <p>Previous: <strong>{prev || '—'}</strong></p>
      </div>

      <div className="code-ref-section">
        <h3 className="section-label">Code Reference</h3>
        <CodeBlock code={CODE} />
      </div>

      <Quiz hookName="useRef" questions={QUESTIONS} />
    </div>
  )
}
