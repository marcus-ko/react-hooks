interface Props {
  code: string
  label?: string
}

export default function CodeBlock({ code, label }: Props) {
  return (
    <div className="code-block-wrapper">
      {label && <p className="code-block-label">{label}</p>}
      <pre className="code-block"><code>{code.trim()}</code></pre>
    </div>
  )
}
