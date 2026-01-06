import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Components } from "react-markdown";

interface ResearchMarkdownProps {
  content: string;
}

export function ResearchMarkdown({ content }: ResearchMarkdownProps) {
  const components: Components = {
    h1: ({ children }) => (
      <h1 className="text-2xl font-bold text-foreground mb-4 pb-2 border-b border-border flex items-center gap-2">
        <span className="w-1 h-6 bg-primary rounded-full" />
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2 className="text-lg font-semibold text-foreground mt-6 mb-3 flex items-center gap-2">
        <span className="w-1.5 h-1.5 bg-primary rounded-full" />
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="text-base font-semibold text-foreground mt-4 mb-2 pl-3 border-l-2 border-primary/50">
        {children}
      </h3>
    ),
    h4: ({ children }) => (
      <h4 className="text-sm font-semibold text-muted-foreground mt-3 mb-1 uppercase tracking-wide">
        {children}
      </h4>
    ),
    p: ({ children }) => (
      <p className="text-sm text-foreground/90 leading-relaxed mb-3">
        {children}
      </p>
    ),
    ul: ({ children }) => (
      <ul className="space-y-1.5 mb-4 ml-1">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="space-y-1.5 mb-4 ml-1 list-decimal list-inside">
        {children}
      </ol>
    ),
    li: ({ children }) => (
      <li className="text-sm text-foreground/90 flex items-start gap-2">
        <span className="w-1.5 h-1.5 bg-primary/60 rounded-full mt-2 flex-shrink-0" />
        <span className="flex-1">{children}</span>
      </li>
    ),
    strong: ({ children }) => (
      <strong className="font-semibold text-foreground">{children}</strong>
    ),
    em: ({ children }) => (
      <em className="italic text-foreground/80">{children}</em>
    ),
    a: ({ href, children }) => (
      <a 
        href={href} 
        target="_blank" 
        rel="noopener noreferrer"
        className="text-primary hover:text-primary/80 underline underline-offset-2 transition-colors"
      >
        {children}
      </a>
    ),
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-primary/30 pl-4 py-2 my-4 bg-muted/30 rounded-r-md italic text-foreground/80">
        {children}
      </blockquote>
    ),
    code: ({ children, className }) => {
      const isInline = !className;
      if (isInline) {
        return (
          <code className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono text-primary">
            {children}
          </code>
        );
      }
      return (
        <code className="block bg-muted p-3 rounded-md text-xs font-mono overflow-x-auto my-3">
          {children}
        </code>
      );
    },
    pre: ({ children }) => (
      <pre className="bg-muted rounded-lg overflow-hidden my-4">
        {children}
      </pre>
    ),
    hr: () => (
      <hr className="my-6 border-t border-border" />
    ),
    table: ({ children }) => (
      <div className="my-4 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          {children}
        </table>
      </div>
    ),
    thead: ({ children }) => (
      <thead className="bg-muted/50 border-b border-border">
        {children}
      </thead>
    ),
    tbody: ({ children }) => (
      <tbody className="divide-y divide-border">
        {children}
      </tbody>
    ),
    tr: ({ children }) => (
      <tr className="hover:bg-muted/30 transition-colors">
        {children}
      </tr>
    ),
    th: ({ children }) => (
      <th className="px-4 py-2.5 text-left font-semibold text-foreground text-xs uppercase tracking-wide">
        {children}
      </th>
    ),
    td: ({ children }) => (
      <td className="px-4 py-2.5 text-foreground/90">
        {children}
      </td>
    ),
  };

  return (
    <div className="research-markdown">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
