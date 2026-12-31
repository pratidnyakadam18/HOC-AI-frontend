import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import remarkGfm from 'remark-gfm';
import bash from 'highlight.js/lib/languages/bash';
import css from 'highlight.js/lib/languages/css';
import go from 'highlight.js/lib/languages/go';
import java from 'highlight.js/lib/languages/java';
import javascript from 'highlight.js/lib/languages/javascript';
import json from 'highlight.js/lib/languages/json';
import python from 'highlight.js/lib/languages/python';
import sql from 'highlight.js/lib/languages/sql';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';
import 'highlight.js/styles/github.css';

const languages = {
  bash, sh: bash,
  css,
  go,
  java,
  javascript, js: javascript, jsx: javascript,
  json,
  python, py: python,
  sql,
  typescript, ts: typescript, tsx: typescript,
  xml, html: xml,
};

function safeUrlTransform(value) {
  if (/^(https?:|mailto:)/i.test(value) || value.startsWith('#') || value.startsWith('/')) return value;
  return '';
}

function CodeBlock({ children, ...props }) {
  const [copied, setCopied] = useState(false);

  const copyCode = async () => {
    const code = children?.props?.children;
    try {
      await navigator.clipboard.writeText(typeof code === 'string' ? code.replace(/\n$/, '') : '');
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <pre {...props}>
      <button className="code-copy-button" onClick={copyCode} aria-label="Copy code" title="Copy code">
        {copied ? <Check size={13} /> : <Copy size={13} />}<span>{copied ? 'Copied' : 'Copy code'}</span>
      </button>
      {children}
    </pre>
  );
}

export default function MarkdownRenderer({ content }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[[rehypeHighlight, { languages }]]}
      urlTransform={safeUrlTransform}
      components={{
        a: ({ children, ...props }) => <a {...props} target="_blank" rel="noreferrer">{children}</a>,
        pre: CodeBlock,
        code: ({ className, children, ...props }) => (
          <code className={className} {...props}>{children}</code>
        ),
      }}
    >
      {content || ''}
    </ReactMarkdown>
  );
}
