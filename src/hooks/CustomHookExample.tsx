import { useState, useEffect } from 'react'
import CodeBlock from '../components/CodeBlock'
import Quiz from '../components/Quiz'
import type { QuizQuestion } from '../components/Quiz'

const CODE = `
// Rules: name starts with "use", can call other hooks, returns anything useful

// ── Custom hook: useWindowSize ──
function useWindowSize() {
  const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight })
  useEffect(() => {
    const update = () => setSize({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])
  return size
}

// ── Custom hook: useLocalStorage ──
function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    const stored = localStorage.getItem(key)
    return stored ? JSON.parse(stored) : initial
  })
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])
  return [value, setValue] as const
}

// ── Key insight: hooks share logic, not state ──
// Each component that calls useWindowSize gets its own independent state instance
function A() { const { w } = useWindowSize(); return <p>{w}</p> }
function B() { const { w } = useWindowSize(); return <p>{w}</p> }
// A and B each have their own size state — they are NOT sharing the same object
`

const QUESTIONS: QuizQuestion[] = [
  {
    variants: [
      {
        q: 'What is the naming rule for custom hooks?',
        options: [
          'They must end with "Hook"',
          'They must start with "use" — this is required for React to recognize them as hooks',
          'They must start with "use" or "get"',
          'The name can be anything as long as they call useState',
        ],
        correct: 1,
        explanation: 'The "use" prefix is a convention React relies on. Linters enforce it to apply the Rules of Hooks to your custom hook.',
      },
      {
        q: 'A function named `getWindowSize` calls `useState` internally. What will happen?',
        options: [
          'It works fine — the name is irrelevant',
          'React will warn, and lint rules will flag it because the "use" prefix is missing',
          'It throws a runtime error because only "use"-prefixed functions can call hooks',
          'It works in development but fails in production',
        ],
        correct: 1,
        explanation: 'Without the "use" prefix, the eslint-plugin-react-hooks rules won\'t apply, and React cannot safely ensure hook rules are followed.',
      },
      {
        q: 'Which of these is a valid custom hook?',
        options: [
          'function fetchUser() { const [data, setData] = useState(null); ... }',
          'function useUser(id: string) { const [data, setData] = useState(null); ... return data }',
          'const UserHook = () => { useState(null) }',
          'class useAuth extends React.Hook { ... }',
        ],
        correct: 1,
        explanation: 'A custom hook is a plain function starting with "use" that can call other hooks. It returns whatever the caller needs.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'When two components both call the same custom hook, do they share state?',
        options: [
          'Yes — custom hooks act like a global store',
          'No — each call is independent; every component gets its own isolated state',
          'Only if the hook uses useContext internally',
          'Yes, but only if the hook uses useReducer',
        ],
        correct: 1,
        explanation: 'Custom hooks share logic, not state. Every component that calls the hook gets its own state instance.',
      },
      {
        q: 'How do you share state between components using a custom hook?',
        options: [
          'Call the hook at the top level of the app',
          'You cannot — custom hooks always create independent state',
          'Lift the state up to a common parent and pass it down, or use context inside the hook',
          'Use the same hook name in both components',
        ],
        correct: 2,
        explanation: 'Custom hooks share logic. To share state, lift it to a parent and pass it via props, or use a context-based hook.',
      },
      {
        q: 'What is the main purpose of a custom hook?',
        options: [
          'To replace React.memo for performance',
          'To extract and reuse stateful logic across multiple components',
          'To replace useEffect for all side effects',
          'To create global state without a library',
        ],
        correct: 1,
        explanation: 'Custom hooks are about code reuse. They extract logic (state + effects + subscriptions) into a named unit that any component can call.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'Do the Rules of Hooks apply inside custom hooks?',
        options: [
          'No — custom hooks have relaxed rules',
          'Yes — you must call hooks at the top level and only from React functions or other hooks',
          'Only if the custom hook is exported',
          'Only for useState and useEffect, not for other hooks',
        ],
        correct: 1,
        explanation: 'All React hook rules apply inside custom hooks. You cannot call hooks conditionally or inside loops, even in a custom hook.',
      },
      {
        q: 'Can a custom hook call another custom hook?',
        options: [
          'No — custom hooks can only call built-in React hooks',
          'Yes — custom hooks can call any other hooks, including other custom hooks',
          'Yes, but only one level of nesting is allowed',
          'Only if both hooks have the same dep array',
        ],
        correct: 1,
        explanation: 'Custom hooks compose freely. useFetchUser might call useDebounce which calls useState and useEffect — any depth is fine.',
      },
      {
        q: 'Why can\'t you call a hook inside an if statement, even inside a custom hook?',
        options: [
          'It is a style convention, not a hard requirement',
          'React tracks hooks by their call order — conditional calls change the order between renders and corrupt state',
          'If statements prevent React from optimizing the hook',
          'It is only disallowed in class components',
        ],
        correct: 1,
        explanation: 'React uses the order of hook calls to associate state. Skipping a hook call in one render changes the order and causes state mismatches.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'What is the difference between a custom hook and a regular utility function?',
        options: [
          'There is no difference — both can call useState',
          'A custom hook can call React hooks; a regular utility function cannot',
          'A custom hook runs on every render; a utility function runs once',
          'Custom hooks must return JSX; utility functions return data',
        ],
        correct: 1,
        explanation: 'A regular function cannot call useState, useEffect, etc. A custom hook (prefixed with "use") can call any React hook.',
      },
      {
        q: 'useFetch(url) returns { data, loading, error }. A regular function getFetch(url) could not do this because:',
        options: [
          'Regular functions cannot return objects',
          'Regular functions cannot call useState/useEffect to track async state across renders',
          'Regular functions run only once',
          'Regular functions are not allowed to be async',
        ],
        correct: 1,
        explanation: 'The loading/error state needs to survive re-renders and trigger them when it changes — only possible with hooks.',
      },
      {
        q: 'You extract a complex form validation into a function. When should you make it a custom hook vs. a utility function?',
        options: [
          'Always make it a hook — hooks are always better',
          'Make it a hook only if it needs to call other hooks (useState, useEffect) to manage state or side effects',
          'Make it a utility if it has more than 5 lines',
          'Utility functions cannot be used inside components',
        ],
        correct: 1,
        explanation: 'If the logic only transforms data (pure function), a utility is simpler. If it needs state or effects, make it a hook.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'What is the best way to test a custom hook in isolation?',
        options: [
          'Mount a full React app and test the UI output',
          'Use renderHook() from @testing-library/react to call the hook without a UI component',
          'Convert the hook to a class and test the class methods',
          'Custom hooks cannot be unit tested',
        ],
        correct: 1,
        explanation: 'renderHook() creates a minimal wrapper component so you can call the hook and assert on its return values directly.',
      },
      {
        q: 'Which of the following is a sign that logic should be extracted into a custom hook?',
        options: [
          'The logic is a single line',
          'The same useState + useEffect pattern is repeated in three different components',
          'The component renders a list',
          'The logic uses useMemo',
        ],
        correct: 1,
        explanation: 'The DRY principle — if the same stateful logic appears multiple times, extract it into a named custom hook.',
      },
      {
        q: 'A custom hook useOnlineStatus() subscribes to navigator.onLine changes. What should its return value be?',
        options: [
          'A React element showing online/offline status',
          'The current boolean online status — callers decide how to use it in their UI',
          'A dispatch function to toggle online status',
          'An event listener reference',
        ],
        correct: 1,
        explanation: 'Hooks should return data/state/callbacks — not JSX. The calling component decides how to render the value.',
      },
    ],
  },
]

function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key)
      return stored ? JSON.parse(stored) : initialValue
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])

  return [value, setValue] as const
}

function useFetch<T>(url: string) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    fetch(url)
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then(setData)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [url])

  return { data, loading, error }
}

type Post = { id: number; title: string; body: string }

export default function CustomHookExample() {
  const [name, setName] = useLocalStorage('hook-demo-name', '')
  const { data: post, loading, error } = useFetch<Post>(
    'https://jsonplaceholder.typicode.com/posts/1'
  )

  return (
    <div className="hook-section">
      <h2>Custom Hooks</h2>
      <p className="hook-desc">
        Extract reusable stateful logic into your own hooks. Any function
        starting with <code>use</code> that calls other hooks is a custom hook.
      </p>

      <div className="example-block">
        <h3>useLocalStorage</h3>
        <p>Your name persists across page refreshes:</p>
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Type your name..."
        />
        {name && <p>Saved: <strong>{name}</strong></p>}
        <p className="hint">Refresh the page — your name will still be here.</p>
      </div>

      <div className="example-block">
        <h3>useFetch</h3>
        {loading && <p>Loading...</p>}
        {error && <p style={{ color: 'red' }}>Error: {error}</p>}
        {post && (
          <div className="fetch-result">
            <strong>{post.title}</strong>
            <p>{post.body}</p>
          </div>
        )}
        <p className="hint">Fetched from JSONPlaceholder — a free fake REST API.</p>
      </div>

      <div className="code-ref-section">
        <h3 className="section-label">Code Reference</h3>
        <CodeBlock code={CODE} />
      </div>

      <Quiz hookName="Custom Hooks" questions={QUESTIONS} />
    </div>
  )
}
