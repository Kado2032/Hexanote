import { CopyButton } from './copy-button'

// 再帰的にテキストを取り出す関数
function extractText(children: any): string {
  if (typeof children === 'string') return children
  if (Array.isArray(children)) return children.map(extractText).join('')
  if (children?.props?.children) return extractText(children.props.children)
  return ''
}

export function CodeBlock({ children, ...props }: any) {
  const code = extractText(children)

  return (
    <div className="relative">
      <pre {...props}>{children}</pre>
      <CopyButton code={code} />
    </div>
  )
}