import { useState } from 'react'
import './App.css'
import UseStateExample from './hooks/UseStateExample'
import UseEffectExample from './hooks/UseEffectExample'
import UseContextExample from './hooks/UseContextExample'
import UseReducerExample from './hooks/UseReducerExample'
import UseRefExample from './hooks/UseRefExample'
import UseMemoExample from './hooks/UseMemoExample'
import UseCallbackExample from './hooks/UseCallbackExample'
import UseLayoutEffectExample from './hooks/UseLayoutEffectExample'
import CustomHookExample from './hooks/CustomHookExample'
import UseIdExample from './hooks/UseIdExample'
import UseTransitionExample from './hooks/UseTransitionExample'
import UseDeferredValueExample from './hooks/UseDeferredValueExample'

const HOOKS = [
  { label: 'useState',          component: <UseStateExample /> },
  { label: 'useEffect',         component: <UseEffectExample /> },
  { label: 'useContext',        component: <UseContextExample /> },
  { label: 'useReducer',        component: <UseReducerExample /> },
  { label: 'useRef',            component: <UseRefExample /> },
  { label: 'useMemo',           component: <UseMemoExample /> },
  { label: 'useCallback',       component: <UseCallbackExample /> },
  { label: 'useLayoutEffect',   component: <UseLayoutEffectExample /> },
  { label: 'useId',             component: <UseIdExample />, badge: '18' },
  { label: 'useTransition',     component: <UseTransitionExample />, badge: '18' },
  { label: 'useDeferredValue',  component: <UseDeferredValueExample />, badge: '18' },
  { label: 'Custom Hooks',      component: <CustomHookExample /> },
]

export default function App() {
  const [active, setActive] = useState(0)

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <h1 className="sidebar-title">React Hooks</h1>
        <nav>
          {HOOKS.map((hook, i) => (
            <button
              key={hook.label}
              className={`nav-btn ${active === i ? 'active' : ''}`}
              onClick={() => setActive(i)}
            >
              {hook.label}
              {'badge' in hook && hook.badge && (
                <span className="nav-badge">{hook.badge}</span>
              )}
            </button>
          ))}
        </nav>
      </aside>

      <main className="content">
        {HOOKS[active].component}
      </main>
    </div>
  )
}
