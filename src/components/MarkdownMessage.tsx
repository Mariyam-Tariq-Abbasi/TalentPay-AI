import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Check, Copy, ExternalLink } from 'lucide-react';

interface MarkdownMessageProps {
  content: string;
}

function safeHref(url?: string): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('mailto:')
  ) {
    return trimmed;
  }
  return undefined;
}

function CodeBlock({ code, language }: { code: string; language?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="my-3 rounded-xl overflow-hidden border border-white/[0.08] bg-[#09090d]">
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-white/[0.06] bg-white/[0.02]">
        <span className="text-[11px] font-mono text-zinc-500">
          {language || 'output'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-white transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" />
              <span className="text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-3.5 overflow-x-auto obsidian-scroll text-[12.5px] leading-relaxed font-mono text-zinc-200">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function MarkdownMessage({ content }: MarkdownMessageProps) {
  return (
    <div className="markdown-body break-words">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a({ href, children }) {
            const safe = safeHref(href);
            if (!safe) {
              return <span className="text-zinc-300 underline decoration-zinc-600">{children}</span>;
            }
            const isMailto = safe.startsWith('mailto:');
            return (
              <a
                href={safe}
                target={isMailto ? undefined : '_blank'}
                rel={isMailto ? undefined : 'noopener noreferrer'}
                className="inline-flex items-center gap-1 text-indigo-300 hover:text-indigo-200 underline underline-offset-2 decoration-indigo-400/40 hover:decoration-indigo-300 transition-colors break-all"
              >
                <span>{children}</span>
                {!isMailto && <ExternalLink className="w-3 h-3 shrink-0 opacity-75" />}
              </a>
            );
          },
          table({ children }) {
            return (
              <div className="my-3.5 w-full overflow-x-auto obsidian-scroll rounded-xl border border-white/[0.08] bg-[#0b0b10]">
                <table className="w-full text-left border-collapse text-[13px] min-w-[460px]">
                  {children}
                </table>
              </div>
            );
          },
          thead({ children }) {
            return (
              <thead className="bg-white/[0.035] border-b border-white/[0.08] text-zinc-300">
                {children}
              </thead>
            );
          },
          th({ children }) {
            return (
              <th className="px-3.5 py-2.5 font-semibold text-xs text-zinc-200 whitespace-nowrap tracking-wide">
                {children}
              </th>
            );
          },
          tbody({ children }) {
            return <tbody className="divide-y divide-white/[0.05]">{children}</tbody>;
          },
          tr({ children }) {
            return (
              <tr className="hover:bg-white/[0.025] transition-colors">
                {children}
              </tr>
            );
          },
          td({ children }) {
            return (
              <td className="px-3.5 py-2.5 text-zinc-200 tabular-nums align-top">
                {children}
              </td>
            );
          },
          code({ className, children, ...props }) {
            const text = String(children).replace(/\n$/, '');
            const match = /language-(\w+)/.exec(className || '');
            const isBlock = Boolean(match) || text.includes('\n');

            if (isBlock) {
              return <CodeBlock code={text} language={match?.[1]} />;
            }

            return (
              <code
                {...props}
                className="px-1.5 py-0.5 rounded-md bg-white/[0.07] border border-white/[0.07] font-mono text-[12.5px] text-indigo-200 tabular-nums"
              >
                {children}
              </code>
            );
          },
          pre({ children }) {
            return <>{children}</>;
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
