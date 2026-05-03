# React Hooks Reference App

An interactive reference and interview-prep tool covering every major React hook. Each hook page includes a live demo, a code reference cheat sheet, and a 5-question multiple-choice quiz that rotates to fresh variations as you answer correctly.

## Hooks covered

| Hook | Notes |
|------|-------|
| `useState` | State management, functional updaters, lazy initialization, immutable updates |
| `useEffect` | Timing, dependency array, cleanup, async patterns, race conditions |
| `useContext` | Prop drilling, re-render behavior, context splitting, default values |
| `useReducer` | Reducer purity, action conventions, dispatch, lazy init |
| `useRef` | DOM refs, mutable values, previous-value pattern |
| `useMemo` | Caching expensive values, stable references for memoized children |
| `useCallback` | Stable function references, React.memo pairing, stale closures |
| `useLayoutEffect` | Pre-paint timing, DOM measurements, SSR behavior |
| `useId` *(React 18)* | Accessible form IDs, SSR-safe, multiple IDs from one call |
| `useTransition` *(React 18)* | Non-urgent updates, isPending, concurrent rendering |
| `useDeferredValue` *(React 18)* | Deferred values, staleness detection, useMemo pairing |
| Custom Hooks | Naming rules, logic sharing vs. state sharing, testing |

## Features

- **Live demos** — interact with each hook to see it in action
- **Code reference** — a dark-themed cheat sheet showing canonical usage patterns and common gotchas
- **Interview quiz** — 5 multiple-choice questions per hook; answer correctly and the question rotates to a slightly different phrasing so the review stays fresh

## Getting started

```bash
npm install
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173) in your browser.

## Other scripts

```bash
npm run build    # production build
npm run preview  # preview the production build locally
```

## Tech stack

- React 19 with TypeScript
- Vite 8
- React Compiler enabled
