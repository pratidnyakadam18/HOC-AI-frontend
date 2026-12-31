import { useState } from 'react';
import { Check, Copy, RotateCcw, UserRound } from 'lucide-react';
import MarkdownRenderer from '../Markdown/MarkdownRenderer.jsx';

export default function MessageBubble({ message, onRetry, onRegenerate }) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';

  const copyResponse = async () => {
    try {
      await navigator.clipboard.writeText(message.content || '');
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <article className={`message-row ${isUser ? 'message-user' : 'message-assistant'}`}>
      {!isUser && <div className="assistant-avatar"><span>H</span></div>}
      <div className="message-content-wrap">
        <div className="message-author">{isUser ? <><UserRound size={13} /> You</> : 'HOC AI'}</div>
        <div className={`message-content ${isUser ? 'user-content' : ''}`}>
          {isUser ? <p>{message.content}</p> : <MarkdownRenderer content={message.content} />}
          {!isUser && !message.content && !message.error && !message.interrupted && (
            <span className="typing-dots" aria-label="HOC AI is responding"><i /><i /><i /></span>
          )}
          {message.interrupted && <p className="message-notice">Generation stopped.</p>}
          {message.error && (
            <div className="message-error">
              <p>{message.error}</p>
              <button className="text-action" onClick={() => onRetry(message.id)}><RotateCcw size={14} /> Try again</button>
            </div>
          )}
        </div>
        {!isUser && message.content && (
          <div className="message-toolbar">
            <button title={copied ? 'Copied' : 'Copy response'} aria-label="Copy response" onClick={copyResponse}>
              {copied ? <Check size={14} /> : <Copy size={14} />}<span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
            {onRegenerate && <button title="Regenerate response" aria-label="Regenerate response" onClick={onRegenerate}><RotateCcw size={14} /><span>Regenerate</span></button>}
          </div>
        )}
      </div>
    </article>
  );
}
