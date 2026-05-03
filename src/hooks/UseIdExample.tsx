import { useId, useState } from 'react'
import CodeBlock from '../components/CodeBlock'
import Quiz from '../components/Quiz'
import type { QuizQuestion } from '../components/Quiz'

const CODE = `
// useId — generates a stable, unique, hydration-safe ID
// Introduced in React 18

const id = useId()
// renders something like :r0:, :r1:, etc.

// ── Primary use: accessible form fields ──
function Field({ label }: { label: string }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <input id={id} />
    </div>
  )
}

// ── Multiple IDs from one call — append a suffix ──
function PersonForm() {
  const baseId = useId()
  return (
    <>
      <label htmlFor={baseId + '-first'}>First name</label>
      <input id={baseId + '-first'} />

      <label htmlFor={baseId + '-last'}>Last name</label>
      <input id={baseId + '-last'} />
    </>
  )
}

// ── What NOT to use it for ──
// useId is for HTML attributes (id, aria-*), NOT for list keys
// List keys should come from your data (e.g. item.id)
`

const QUESTIONS: QuizQuestion[] = [
  {
    variants: [
      {
        q: 'What is the primary purpose of the useId hook?',
        options: [
          'To generate unique keys for list items',
          'To create stable, unique IDs for accessibility attributes like htmlFor and aria-labelledby',
          'To track component instance counts',
          'To generate random values for testing',
        ],
        correct: 1,
        explanation: 'useId generates a unique ID that is safe to use in HTML attributes — its main use is linking form inputs to labels via htmlFor.',
      },
      {
        q: 'Why should you use useId instead of a counter variable or Math.random() for element IDs?',
        options: [
          'useId is faster than Math.random()',
          'useId produces the same ID on both the server and client, avoiding hydration mismatches',
          'Math.random() is not allowed in React components',
          'useId IDs are shorter than random UUIDs',
        ],
        correct: 1,
        explanation: 'Math.random() generates different values on server vs. client, causing SSR hydration mismatches. useId generates deterministic, matching IDs.',
      },
      {
        q: 'Which HTML pattern is useId specifically designed to support?',
        options: [
          '<div key={useId()}>',
          '<label htmlFor={id}><input id={id} />',
          '<img src={useId()} />',
          '<a href={useId()}>',
        ],
        correct: 1,
        explanation: 'Linking a label to an input via matching id/htmlFor is the canonical accessibility pattern useId enables safely.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'What does a useId value look like at runtime?',
        options: [
          'A sequential integer like 0, 1, 2',
          'A string like :r0: or :r3: — colon-wrapped to avoid conflicts with CSS selectors',
          'A UUID like 550e8400-e29b-41d4-a716',
          'The component\'s display name',
        ],
        correct: 1,
        explanation: 'useId produces strings like :r0: — the colon prefix/suffix makes them valid HTML IDs that are unlikely to conflict with class names or other IDs.',
      },
      {
        q: 'Can you use a useId value as a CSS selector?',
        options: [
          'Yes — useId values are valid CSS class names',
          'No — the colon characters in useId values make them invalid as CSS selectors without escaping',
          'Yes — React automatically escapes them when used in style attributes',
          'Only in CSS modules',
        ],
        correct: 1,
        explanation: 'The colons in :r0: are not valid unescaped in CSS selectors. This is intentional — they are for HTML id/aria attributes only.',
      },
      {
        q: 'Are useId values stable across re-renders of the same component?',
        options: [
          'No — a new ID is generated on every render',
          'Yes — the ID is stable for the lifetime of the component instance',
          'Only if you pass a seed value to useId',
          'Only when the dep array is empty',
        ],
        correct: 1,
        explanation: 'useId returns the same value on every render of a component instance, similar to how a ref is stable.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'You render the same component twice on a page. Do both instances share the same ID?',
        options: [
          'Yes — all instances share the same ID',
          'No — each component instance gets its own unique ID from useId',
          'Only if they share the same parent',
          'Yes, unless you pass a key prop',
        ],
        correct: 1,
        explanation: 'useId generates a unique ID per component instance. Two <Field /> components each get different IDs, preventing conflicting HTML IDs.',
      },
      {
        q: 'You need a first-name input and a last-name input in one component. What is the correct approach?',
        options: [
          'Call useId() twice — once per field',
          'Call useId() once and append suffixes like baseId + "-first" and baseId + "-last"',
          'Share one ID between both inputs',
          'Use index-based IDs like "field-0" and "field-1"',
        ],
        correct: 1,
        explanation: 'Calling useId once per component and using suffixes is the recommended pattern — it reduces the number of IDs tracked by React.',
      },
      {
        q: 'The same component renders on the server and client. What guarantees that the IDs match for hydration?',
        options: [
          'React uses the same random seed on both environments',
          'useId uses a deterministic algorithm based on the component\'s position in the tree — same tree = same IDs',
          'IDs are sent from the server to the client via cookies',
          'React skips ID generation on the server',
        ],
        correct: 1,
        explanation: 'useId is deterministic — it derives IDs from the component\'s tree position. As long as server and client render the same tree, IDs match.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'Should you use useId to generate keys for list items?',
        options: [
          'Yes — useId is perfect for stable list keys',
          'No — useId generates the same ID per instance across renders; list keys should come from your data',
          'Only if the list items have no natural IDs',
          'Yes, but only for static lists',
        ],
        correct: 1,
        explanation: 'React docs explicitly say: do not use useId for list keys. Keys must identify data items across renders — use your data\'s own IDs.',
      },
      {
        q: 'What is wrong with `items.map((item, i) => <li key={useId()}>`?',
        options: [
          'useId cannot be called inside map()',
          'useId returns the same value every render, so keys are not unique per item',
          'Nothing — this is correct usage',
          'useId is a hook and cannot be called in a callback',
        ],
        correct: 3,
        explanation: 'Hooks cannot be called inside callbacks or loops — this violates the Rules of Hooks. Also, useId is for HTML attributes, not list keys.',
      },
      {
        q: 'useId is most useful when building:',
        options: [
          'High-performance list renderers',
          'Reusable form components that need accessible input/label pairings and work in SSR',
          'Animation utilities',
          'Data fetching hooks',
        ],
        correct: 1,
        explanation: 'useId shines in design systems and reusable form components where multiple instances on one page would conflict without unique, SSR-safe IDs.',
      },
    ],
  },
  {
    variants: [
      {
        q: 'In what React version was useId introduced?',
        options: ['React 16', 'React 17', 'React 18', 'React 19'],
        correct: 2,
        explanation: 'useId was introduced in React 18 as part of the concurrent features release.',
      },
      {
        q: 'Which of the following is a valid use of useId?',
        options: [
          'aria-describedby={useId()}',
          'style={{ color: useId() }}',
          'data-testid={useId()}',
          'aria-labelledby={id} where id = useId()',
        ],
        correct: 3,
        explanation: 'aria-labelledby with a matching element id is exactly what useId is for — linking ARIA attributes to their targets accessibly.',
      },
      {
        q: 'You call useId() at the top of a component. What happens if you conditionally render the element that uses the ID?',
        options: [
          'useId must be called inside the conditional block',
          'Nothing — useId is called unconditionally at the top level (per Rules of Hooks) and the ID is used or not used in JSX',
          'React throws an error if the ID is unused',
          'The ID changes every time the element is shown/hidden',
        ],
        correct: 1,
        explanation: 'Like all hooks, useId must be called unconditionally at the top level. The returned ID value can be used conditionally in JSX.',
      },
    ],
  },
]

function AccessibleField({ label, type = 'text' }: { label: string; type?: string }) {
  const id = useId()
  return (
    <div style={{ marginBottom: 12 }}>
      <label htmlFor={id} style={{ display: 'block', marginBottom: 4, fontWeight: 600, fontSize: 13 }}>
        {label}
      </label>
      <input id={id} type={type} placeholder={`Enter ${label.toLowerCase()}...`} />
      <p className="hint" style={{ marginTop: 4 }}>
        This input's id is: <code style={{ background: '#f0eeff', padding: '1px 6px', borderRadius: 4 }}>{id}</code>
      </p>
    </div>
  )
}

function PersonForm() {
  const baseId = useId()
  const [vals, setVals] = useState({ first: '', last: '' })
  return (
    <div>
      <div style={{ marginBottom: 12 }}>
        <label htmlFor={`${baseId}-first`} style={{ display: 'block', marginBottom: 4, fontWeight: 600, fontSize: 13 }}>
          First name
        </label>
        <input
          id={`${baseId}-first`}
          value={vals.first}
          onChange={e => setVals(v => ({ ...v, first: e.target.value }))}
          placeholder="First name..."
        />
      </div>
      <div>
        <label htmlFor={`${baseId}-last`} style={{ display: 'block', marginBottom: 4, fontWeight: 600, fontSize: 13 }}>
          Last name
        </label>
        <input
          id={`${baseId}-last`}
          value={vals.last}
          onChange={e => setVals(v => ({ ...v, last: e.target.value }))}
          placeholder="Last name..."
        />
      </div>
      <p className="hint" style={{ marginTop: 8 }}>
        Both IDs share one base: <code style={{ background: '#f0eeff', padding: '1px 6px', borderRadius: 4 }}>{baseId}</code>
      </p>
    </div>
  )
}

export default function UseIdExample() {
  return (
    <div className="hook-section">
      <h2>useId</h2>
      <p className="hook-desc">
        Generates a stable, unique, SSR-safe ID for accessibility attributes
        like <code>htmlFor</code>, <code>aria-labelledby</code>, and <code>aria-describedby</code>.
        Introduced in React 18.
      </p>

      <div className="example-block">
        <h3>Accessible form fields — each instance gets its own ID</h3>
        <AccessibleField label="Email" type="email" />
        <AccessibleField label="Username" />
        <p className="hint">
          Each rendered instance of AccessibleField gets a different ID — no conflicts even with multiple instances on the page.
        </p>
      </div>

      <div className="example-block">
        <h3>Multiple IDs from one useId call</h3>
        <PersonForm />
      </div>

      <div className="code-ref-section">
        <h3 className="section-label">Code Reference</h3>
        <CodeBlock code={CODE} />
      </div>

      <Quiz hookName="useId" questions={QUESTIONS} />
    </div>
  )
}
