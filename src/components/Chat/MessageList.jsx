import { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble.jsx';

export default function MessageList({ messages, generating, onRetry, onRegenerate }) {
  const scrollRef = useRef(null);
  const stickToBottom = useRef(true);

  useEffect(() => {
    if (stickToBottom.current && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleScroll = () => {
    const element = scrollRef.current;
    if (!element) return;
    stickToBottom.current = element.scrollHeight - element.scrollTop - element.clientHeight < 120;
  };

  return (
    <div className="message-scroll" ref={scrollRef} onScroll={handleScroll}>
      <div className="message-list">
        {messages.map((message, index) => (
          <MessageBubble
            key={message.id || `${message.role}-${index}`}
            message={message}
            onRetry={onRetry}
            onRegenerate={!generating && index === messages.length - 1 && message.role === 'assistant' ? onRegenerate : null}
          />
        ))}
      </div>
    </div>
  );
}
