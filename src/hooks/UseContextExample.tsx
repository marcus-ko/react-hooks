import { createContext, useContext, useState } from 'react'
import CodeBlock from '../components/CodeBlock'
import Quiz from '../components/Quiz'
import type { QuizQuestion } from '../components/Quiz'

const CODE = `
// 1. Create context — default value is used when there is no Provider above
const ThemeCtx = createContext<{ theme: string; toggle: () => void }>({
  theme: 'light',
  toggle: () => {},
})

// 2. Provide value high in the tree
function App() {
  const [theme, setTheme] = useState('light')
  const toggle = () => setTheme(t => t === 'light' ? 'dark' : 'light')
  return (
    <ThemeCtx.Provider value={{ theme, toggle }}>
      <Page />
    </ThemeCtx.Provider>
  )
}

// 3. Consume anywhere in the subtree — no prop drilling needed
function DeepChild() {
  const { theme, toggle } = useContext(ThemeCtx)
  return <button onClick={toggle}>Current theme: {theme}</button>
}

// Performance tip: split contexts by update frequency
// so consumers only re-render when their specific slice changes
const UserCtx   = createContext(null)  // changes rarely
const ThemeCtx2 = createContext(null)  // changes often
`

const QUESTIONS: QuizQuestion[] = [
  {
    variants: [
      {
        q: 'What problem does useContext primarily solve?',
        options: [
          'Expensive calculations on every render',
          'Sharing state across a component tree without prop drilling',
          'Persisting state across page refreshes',
          'Running side effects after state changes',
        ],
        correct: 1,
        explanation: 'useContext lets any component in the subtree read shared state without threading props through every intermediate component.',
      },
      {
        q: 'Without useContext, how would you share data from a parent to a deeply nested child?',
        options: [
          'Using useRef',
          'Using localStorage',
          'Passing props through every intermediate component ("prop drilling")',
          'Using useReducer in the parent',
        ],
        correct: 2,
        explanation: 'Context eliminates prop drilling — the need to pass props manually at every level of the tree.',
      },
      {
        q: 'Which of the following is a valid use case for useContext?',
        options: [
          'Caching the result of an expensive calculation',
          'Providing the currently authenticated user to any component in the app',
          'Synchronizing state with the DOM after render',
          'Storing a mutable value that does not cause re-renders',
        ],
        correct: 1,
        explanation: 'Auth state, theme, locale — data needed by many components at different nesting levels — are ideal context candidates.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'When does a component that calls useContext re-render?',
        options: [
          'On every render of the Provider\'s parent',
          'Whenever the context value changes (compared by Object.is)',
          'Only when the component\'s own state changes',
          'Only when the Provider is re-mounted',
        ],
        correct: 1,
        explanation: 'Every consumer re-renders when the context value reference changes. React.memo on consumers does NOT prevent this.',
      },
      {
        q: 'You pass a new object literal as context value on every render: <Ctx.Provider value={{ a, b }}>. What is the consequence?',
        options: [
          'No consequence — React diffs the object properties',
          'All consumers re-render on every render of the Provider parent',
          'React throws a warning about unstable context values',
          'Only consumers that actually use a or b will re-render',
        ],
        correct: 1,
        explanation: 'A new object literal is a new reference every render. Memoize the value with useMemo to avoid unnecessary consumer re-renders.',
      },
      {
        q: 'Does wrapping a context consumer in React.memo prevent it from re-rendering when the context value changes?',
        options: [
          'Yes — React.memo blocks all re-renders from context',
          'No — React.memo only skips re-renders caused by changed props, not context',
          'Yes, but only if the consumer has no props',
          'Yes, if the context value is memoized with useMemo',
        ],
        correct: 1,
        explanation: 'React.memo compares props, not context. A context change always re-renders consumers, regardless of memo.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'What is the default value passed to createContext() used for?',
        options: [
          'It is the initial value set in the Provider',
          'It is used when a component reads the context without a matching Provider above it',
          'It is used on the server during SSR',
          'It prevents the context from being undefined',
        ],
        correct: 1,
        explanation: 'The default value is only used when there is no Provider ancestor. It is helpful for testing components in isolation.',
      },
      {
        q: 'A component calls useContext(MyCtx) but there is no <MyCtx.Provider> above it. What value does it receive?',
        options: [
          'null',
          'undefined',
          'The default value passed to createContext()',
          'React throws an error',
        ],
        correct: 2,
        explanation: 'Without a Provider, the consumer receives the createContext default — not null/undefined unless that is what was passed.',
      },
      {
        q: 'createContext() is called with no argument. A component reads it with useContext without a Provider above. What is the value?',
        options: [
          'An empty object {}',
          'null',
          'undefined',
          'React throws a missing-Provider error',
        ],
        correct: 2,
        explanation: 'createContext() with no argument defaults to undefined, so the consumer receives undefined.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'What is "context splitting" and why is it useful?',
        options: [
          'Using multiple Providers for different slices of state so consumers only re-render for their own slice',
          'Breaking a large context file into multiple files',
          'Using React.createContext multiple times to create fallback contexts',
          'Splitting the Provider into client and server versions',
        ],
        correct: 0,
        explanation: 'If you put fast-changing and slow-changing data in the same context, all consumers re-render on every change. Separate contexts limit the blast radius.',
      },
      {
        q: 'You have auth (rarely changes) and theme (changes often) in one context object. What is the problem?',
        options: [
          'Context cannot hold multiple values',
          'Components that only need auth will re-render every time the theme changes',
          'The context value will be stale after the first render',
          'React.memo cannot be used with this context',
        ],
        correct: 1,
        explanation: 'Splitting into AuthCtx and ThemeCtx lets auth-only consumers skip re-renders caused by theme changes.',
      },
      {
        q: 'Which pattern best prevents excessive context-triggered re-renders?',
        options: [
          'Wrap all consumers in React.memo',
          'Split context by update frequency and memoize the Provider value',
          'Use useRef instead of useState for context state',
          'Pass context value as a prop instead of through Provider',
        ],
        correct: 1,
        explanation: 'Context splitting and a memoized value object (useMemo) are the primary performance levers for context.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'When should you prefer context over prop drilling?',
        options: [
          'Whenever you have more than two components',
          'When data needs to be available to many components at different nesting levels',
          'Always — context is always better than props',
          'Only when using class components',
        ],
        correct: 1,
        explanation: 'For data that a few nearby components share, props are clearer. Context shines when many components at any depth need the same data.',
      },
      {
        q: 'What is a downside of overusing context for all shared state?',
        options: [
          'Context cannot hold complex data types',
          'It makes components harder to reuse and can cause widespread re-renders',
          'Context values are not accessible in TypeScript',
          'Context only works at the top level of the component tree',
        ],
        correct: 1,
        explanation: 'Putting too much in context makes components tightly coupled to a specific context shape and can trigger unnecessary re-renders across the app.',
      },
      {
        q: 'A custom hook wraps useContext and throws if the Provider is missing. What pattern is this?',
        options: [
          'Context guard pattern — improves DX by giving a clear error instead of undefined behavior',
          'Context forwarding pattern',
          'Provider injection pattern',
          'Context memoization pattern',
        ],
        correct: 0,
        explanation: 'Wrapping useContext in a custom hook (e.g., useTheme) that throws when Provider is missing gives clear errors and a clean API.',
      },
    ],
  },
]

type Theme = 'light' | 'dark'
const ThemeContext = createContext<{ theme: Theme; toggle: () => void }>({
  theme: 'light',
  toggle: () => {},
})

function ThemedCard() {
  const { theme } = useContext(ThemeContext)
  return (
    <div className={`themed-card ${theme}`}>
      I'm a deeply nested component.<br />
      Current theme: <strong>{theme}</strong>
    </div>
  )
}

function AnotherChild() {
  const { theme, toggle } = useContext(ThemeContext)
  return (
    <div>
      <p>I also have access to the theme without receiving any props.</p>
      <button onClick={toggle}>Switch to {theme === 'light' ? 'dark' : 'light'}</button>
    </div>
  )
}

export default function UseContextExample() {
  const [theme, setTheme] = useState<Theme>('light')
  const toggle = () => setTheme(t => (t === 'light' ? 'dark' : 'light'))

  return (
    <div className="hook-section">
      <ThemeContext.Provider value={{ theme, toggle }}>
        <h2>useContext</h2>
        <p className="hook-desc">
          Shares state across a component tree without prop drilling.
        </p>

        <div className="example-block">
          <h3>Theme context shared with child components</h3>
          <ThemedCard />
          <AnotherChild />
        </div>
      </ThemeContext.Provider>

      <div className="code-ref-section">
        <h3 className="section-label">Code Reference</h3>
        <CodeBlock code={CODE} />
      </div>

      <Quiz hookName="useContext" questions={QUESTIONS} />
    </div>
  )
}
