import { useReducer, useState } from 'react'
import CodeBlock from '../components/CodeBlock'
import Quiz from '../components/Quiz'
import type { QuizQuestion } from '../components/Quiz'

const CODE = `
// 1. Define your state shape and all possible actions
type State = { count: number; step: number }
type Action =
  | { type: 'increment' }
  | { type: 'decrement' }
  | { type: 'set_step'; step: number }
  | { type: 'reset' }

// 2. Pure reducer — same inputs always produce the same output, no side effects
function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'increment': return { ...state, count: state.count + state.step }
    case 'decrement': return { ...state, count: state.count - state.step }
    case 'set_step':  return { ...state, step: action.step }
    case 'reset':     return { count: 0, step: 1 }
    default:          return state
  }
}

// 3. Wire up in a component
const [state, dispatch] = useReducer(reducer, { count: 0, step: 1 })
dispatch({ type: 'increment' })
dispatch({ type: 'set_step', step: 5 })

// Lazy initializer (3rd arg) — init function runs only once on mount
const [state2, dispatch2] = useReducer(reducer, userId, id => fetchUser(id))
`

const QUESTIONS: QuizQuestion[] = [
  {
    variants: [
      {
        q: 'What does useReducer return?',
        options: [
          'The current state only',
          'A [state, dispatch] tuple',
          'A { state, actions } object',
          'A reducer function',
        ],
        correct: 1,
        explanation: 'useReducer returns [currentState, dispatchFunction] — similar to useState but state changes go through a reducer.',
      },
      {
        q: 'What is the role of the dispatch function returned by useReducer?',
        options: [
          'It directly mutates the state object',
          'It sends an action object to the reducer, which produces the next state',
          'It fetches data based on the current state',
          'It replaces the reducer function at runtime',
        ],
        correct: 1,
        explanation: 'dispatch(action) calls the reducer with (currentState, action) and schedules a re-render with the returned state.',
      },
      {
        q: 'What is the signature of useReducer?',
        options: [
          'useReducer(initialState, reducer)',
          'useReducer(reducer, initialState, init?)',
          'useReducer(actions, reducer, initialState)',
          'useReducer(reducer)',
        ],
        correct: 1,
        explanation: 'useReducer(reducer, initialArg, init?) — reducer is first, initial state second, optional lazy init third.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'When should you prefer useReducer over useState?',
        options: [
          'When you have a single boolean or string value',
          'When state logic is complex, involves multiple sub-values, or next state depends on the previous',
          'Always — useReducer is a strict improvement over useState',
          'Only when you are also using useContext',
        ],
        correct: 1,
        explanation: 'useReducer shines for complex state with multiple related fields or many different update types (add, remove, toggle, reset).',
      },
      {
        q: 'A todo list has add, toggle, delete, and clear actions. useState or useReducer?',
        options: [
          'useState — it is simpler',
          'useReducer — multiple action types on related state is exactly its use case',
          'Both are equally appropriate',
          'useContext — to share the todos across components',
        ],
        correct: 1,
        explanation: 'Multiple action types on a shared piece of state is the canonical useReducer use case.',
      },
      {
        q: 'One advantage of useReducer over multiple useState calls is:',
        options: [
          'useReducer is always faster',
          'All state transitions are centralized in the reducer, making them easier to test and reason about',
          'useReducer triggers fewer re-renders',
          'useReducer supports async actions natively',
        ],
        correct: 1,
        explanation: 'A pure reducer function is easy to unit-test and all state logic lives in one place.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'A reducer function must be:',
        options: [
          'Asynchronous to handle data fetching',
          'Pure — same inputs always produce the same output with no side effects',
          'Defined inside the component to access state',
          'An async generator function',
        ],
        correct: 1,
        explanation: 'A pure reducer makes state transitions predictable and testable. Side effects (fetch, timers) belong in event handlers or useEffect.',
      },
      {
        q: 'You put a fetch() call inside the reducer. What is wrong with this?',
        options: [
          'fetch() is not available in reducers',
          'The reducer is not pure — side effects in reducers cause unpredictable behavior in React\'s concurrent mode',
          'Nothing, it is a common pattern',
          'It would work, but only in class components',
        ],
        correct: 1,
        explanation: 'React may call the reducer multiple times (concurrent mode). Side effects in reducers lead to duplicate requests and bugs.',
      },
      {
        q: 'Which of the following is a valid reducer?',
        options: [
          '(state, action) => { state.count++; return state }',
          '(state, action) => action.type === "inc" ? { ...state, count: state.count + 1 } : state',
          'async (state, action) => ({ ...state, data: await fetch(url) })',
          '(state) => state.count + 1',
        ],
        correct: 1,
        explanation: 'A reducer must be synchronous, pure, and return a new state object — never mutate the incoming state.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'What is the convention for action objects in useReducer?',
        options: [
          '{ name, payload }',
          '{ type, payload? } — a type string describing what happened, optional payload',
          '{ reducer, value }',
          'A plain string like "INCREMENT"',
        ],
        correct: 1,
        explanation: 'The Flux/Redux convention — { type: string, ...payload } — makes actions self-describing and easy to switch on.',
      },
      {
        q: 'Why use a discriminated union for the Action type in TypeScript with useReducer?',
        options: [
          'It is required by TypeScript for useReducer to compile',
          'It gives TypeScript full knowledge of which payload shape matches each action type',
          'It prevents the reducer from handling unknown action types',
          'It automatically generates the reducer switch statement',
        ],
        correct: 1,
        explanation: 'TypeScript narrows the action type inside each switch case, so you get type-safe payloads without manual casting.',
      },
      {
        q: 'Inside a reducer, the default case should:',
        options: [
          'Throw an error for unrecognized action types',
          'Return the current state unchanged',
          'Return an empty initial state',
          'Call dispatch again with the original action',
        ],
        correct: 1,
        explanation: 'Returning state in the default case is safe and idiomatic. React will bail out of re-rendering if the reference is unchanged.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'What is the third argument to useReducer used for?',
        options: [
          'To provide a secondary reducer for nested state',
          'A lazy initializer function — called with the second argument to produce the initial state',
          'To set a maximum number of dispatch calls',
          'To define middleware for actions',
        ],
        correct: 1,
        explanation: 'useReducer(reducer, initArg, init) calls init(initArg) once on mount — equivalent to useState\'s lazy initializer.',
      },
      {
        q: 'useReducer(reducer, userId, fetchUser) — when does fetchUser(userId) run?',
        options: [
          'On every render',
          'Every time dispatch is called',
          'Only once, on the initial render',
          'On every action that changes userId',
        ],
        correct: 2,
        explanation: 'The lazy init function runs only once to set the initial state — it is not called again on subsequent renders or dispatches.',
      },
      {
        q: 'Compared to useState with a lazy initializer, useReducer\'s lazy init pattern is useful when:',
        options: [
          'You need to derive initial state from a prop without re-computing it on re-renders',
          'You want the initial state to reset on every render',
          'You need to fetch data before rendering',
          'You need to share state between components',
        ],
        correct: 0,
        explanation: 'Pass the prop as initArg and a pure transform as init — the transform runs once and stays stable even if the prop later changes.',
      },
    ],
  },
]

type Todo = { id: number; text: string; done: boolean }
type Action =
  | { type: 'ADD'; text: string }
  | { type: 'TOGGLE'; id: number }
  | { type: 'DELETE'; id: number }

function reducer(state: Todo[], action: Action): Todo[] {
  switch (action.type) {
    case 'ADD':
      return [...state, { id: Date.now(), text: action.text, done: false }]
    case 'TOGGLE':
      return state.map(t => t.id === action.id ? { ...t, done: !t.done } : t)
    case 'DELETE':
      return state.filter(t => t.id !== action.id)
    default:
      return state
  }
}

export default function UseReducerExample() {
  const [todos, dispatch] = useReducer(reducer, [
    { id: 1, text: 'Learn useReducer', done: false },
    { id: 2, text: 'Build something cool', done: false },
  ])
  const [input, setInput] = useState('')

  function handleAdd() {
    if (!input.trim()) return
    dispatch({ type: 'ADD', text: input.trim() })
    setInput('')
  }

  return (
    <div className="hook-section">
      <h2>useReducer</h2>
      <p className="hook-desc">
        Like useState but for complex state. All state changes go through a pure
        reducer function — great for lists, forms, or anything with multiple
        action types.
      </p>

      <div className="example-block">
        <h3>Todo list</h3>
        <div className="row">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAdd()}
            placeholder="New todo..."
          />
          <button onClick={handleAdd}>Add</button>
        </div>
        <ul className="todo-list">
          {todos.map(todo => (
            <li key={todo.id} className={todo.done ? 'done' : ''}>
              <span onClick={() => dispatch({ type: 'TOGGLE', id: todo.id })}>
                {todo.text}
              </span>
              <button onClick={() => dispatch({ type: 'DELETE', id: todo.id })}>✕</button>
            </li>
          ))}
        </ul>
        <p className="hint">Click an item to toggle it. All changes go through the reducer.</p>
      </div>

      <div className="code-ref-section">
        <h3 className="section-label">Code Reference</h3>
        <CodeBlock code={CODE} />
      </div>

      <Quiz hookName="useReducer" questions={QUESTIONS} />
    </div>
  )
}
