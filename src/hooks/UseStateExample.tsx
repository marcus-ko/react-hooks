import { useState } from 'react'
import CodeBlock from '../components/CodeBlock'
import Quiz from '../components/Quiz'
import type { QuizQuestion } from '../components/Quiz'

const CODE = `
// Signature
const [state, setState] = useState<T>(initialValue)

// Functional updater — always use when new state depends on previous
setCount(prev => prev + 1)

// Lazy initializer — function is called only on mount, not every render
const [data, setData] = useState(() => JSON.parse(localStorage.getItem('key') || '{}'))

// Immutable object update — spread to preserve other fields
setUser(prev => ({ ...prev, name: 'Alice' }))

// Immutable array updates
setItems(prev => [...prev, newItem])            // add
setItems(prev => prev.filter(i => i.id !== id)) // remove
setItems(prev => prev.map(i => i.id === id ? { ...i, done: true } : i)) // update
`

const QUESTIONS: QuizQuestion[] = [
  {
    variants: [
      {
        q: 'What does calling useState(initialValue) return?',
        options: [
          'The initial value only',
          'A [state, setState] tuple',
          'A { state, setState } object',
          'A ref that holds the state',
        ],
        correct: 1,
        explanation: 'useState returns a two-element array [currentState, setter], typically array-destructured.',
      },
      {
        q: 'Which syntax correctly uses useState?',
        options: [
          'const state = useState(0)',
          'const { value, setValue } = useState(0)',
          'const [value, setValue] = useState(0)',
          'const [value] = useState(0, setter)',
        ],
        correct: 2,
        explanation: 'useState returns an array, so array destructuring is used: [state, setter].',
      },
      {
        q: 'In `const [count, setCount] = useState(0)`, what is setCount?',
        options: [
          'A ref to the DOM element',
          'A function that reads the current count',
          'A function that schedules a state update and re-render',
          'A memoized version of count',
        ],
        correct: 2,
        explanation: 'setCount is the dispatcher — calling it queues an update and schedules a re-render.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'When does React skip a re-render after calling setState?',
        options: [
          'Always — React batches all updates',
          'When the new value is Object.is-equal to the current state',
          'Only when the component is wrapped in React.memo',
          'Only when inside a transition',
        ],
        correct: 1,
        explanation: 'React uses Object.is() to compare old and new state. Same value → bail out, no re-render.',
      },
      {
        q: 'setCount(5) is called when count is already 5. What happens?',
        options: [
          'React re-renders the component',
          'React throws a warning in dev mode',
          'React bails out — no re-render occurs',
          'The update is queued for the next event loop tick',
        ],
        correct: 2,
        explanation: 'Object.is(5, 5) is true, so React skips the re-render entirely.',
      },
      {
        q: 'What comparison does React use internally to detect state changes?',
        options: [
          '== (loose equality)',
          'Deep equality check',
          'JSON.stringify comparison',
          'Object.is',
        ],
        correct: 3,
        explanation: 'Object.is handles edge cases like NaN and -0/+0 better than ===.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'Why prefer `setCount(c => c + 1)` over `setCount(count + 1)` inside a closure?',
        options: [
          'The functional form is faster at runtime',
          'It avoids stale closure bugs by always receiving the latest queued state',
          'count + 1 does not work in strict mode',
          'The functional form batches updates automatically',
        ],
        correct: 1,
        explanation: 'Inside timers or async code, count may be stale. The functional form always gets the current queued value.',
      },
      {
        q: 'You call setCount(count + 1) twice in one click handler and the count only goes up by 1. Why?',
        options: [
          'React deduplicates identical setState calls',
          'React does not allow calling setState twice in one handler',
          'Both calls close over the same stale count value',
          'This is a bug introduced in React 18',
        ],
        correct: 2,
        explanation: 'Both calls read the same count from the closure. Use setCount(c => c + 1) twice so each update chains off the previous.',
      },
      {
        q: 'What does the functional updater guarantee that the direct form does not?',
        options: [
          'That the update is synchronous',
          'That the new state is derived from the most recently queued state',
          'That the component will not re-render',
          'That the update is batched with sibling component updates',
        ],
        correct: 1,
        explanation: 'React passes the latest queued state as the argument, making functional updates safe in batched or async scenarios.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'What is the difference between useState(compute()) and useState(compute)?',
        options: [
          'No difference — React normalizes both',
          'The first calls compute() on every render; the second calls it only on mount',
          'The second throws a TypeError',
          'The first is the lazy form; the second is eager',
        ],
        correct: 1,
        explanation: 'Passing a function reference (not its result) is "lazy initialization" — React calls it only for the initial state.',
      },
      {
        q: 'You want to read from localStorage for the initial value without doing it on every render. How?',
        options: [
          'useState(localStorage.getItem("key"))',
          'useState(() => localStorage.getItem("key"))',
          'useMemo(() => localStorage.getItem("key"), [])',
          'const init = localStorage.getItem("key"); useState(init)',
        ],
        correct: 1,
        explanation: 'The initializer function form ensures localStorage.getItem runs only once on mount.',
      },
      {
        q: 'What is "lazy initialization" in useState?',
        options: [
          'Delaying the first render until data is ready',
          'Passing an initializer function so it runs only once on mount',
          'Using undefined as the initial value',
          'Setting state inside useEffect on mount',
        ],
        correct: 1,
        explanation: 'useState(() => expensiveCalc()) calls expensiveCalc only once, preventing it from re-running on every render.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'How should you update a property of an object stored in state?',
        options: [
          'state.name = "Alice"; setState(state)',
          'setState({ ...state, name: "Alice" })',
          'setState(Object.assign(state, { name: "Alice" }))',
          'setState(prev => { prev.name = "Alice"; return prev })',
        ],
        correct: 1,
        explanation: 'React state must be treated as immutable — create a new object with spread syntax. Mutating and passing the same reference will not trigger a re-render.',
      },
      {
        q: 'Why should you never mutate state directly in React?',
        options: [
          'React enforces immutability with a runtime error',
          'Mutation preserves the same reference, so Object.is returns true and React skips the re-render',
          'Mutation works, but only affects class components',
          'Mutation causes React to create a duplicate component',
        ],
        correct: 1,
        explanation: 'If you mutate the same object and pass the same reference, React sees no change and skips the update.',
      },
      {
        q: 'To add an item to an array in state without bugs, you should:',
        options: [
          'state.push(item); setState(state)',
          'setState(prev => [...prev, item])',
          'setState(prev => prev.push(item))',
          'state[state.length] = item; setState(state)',
        ],
        correct: 1,
        explanation: 'Array.push() mutates in place and returns the new length (not the array). Spread into a new array for an immutable update.',
      },
    ],
  },
]

export default function UseStateExample() {
  const [count, setCount] = useState(0)
  const [darkMode, setDarkMode] = useState(false)
  const [name, setName] = useState('')

  return (
    <div className="hook-section">
      <h2>useState</h2>
      <p className="hook-desc">
        Stores a value and re-renders the component when it changes.
      </p>

      <div className="example-block">
        <h3>Counter</h3>
        <div className="row">
          <button onClick={() => setCount(c => c - 1)}>-</button>
          <span className="value">{count}</span>
          <button onClick={() => setCount(c => c + 1)}>+</button>
          <button onClick={() => setCount(0)}>Reset</button>
        </div>
      </div>

      <div className="example-block">
        <h3>Boolean toggle</h3>
        <button onClick={() => setDarkMode(prev => !prev)}>
          Mode: {darkMode ? 'Dark' : 'Light'}
        </button>
      </div>

      <div className="example-block">
        <h3>Text input</h3>
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Type your name..."
        />
        {name && <p>Hello, <strong>{name}</strong>!</p>}
      </div>

      <div className="code-ref-section">
        <h3 className="section-label">Code Reference</h3>
        <CodeBlock code={CODE} />
      </div>

      <Quiz hookName="useState" questions={QUESTIONS} />
    </div>
  )
}
