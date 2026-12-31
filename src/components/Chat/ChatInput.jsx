import { useEffect, useRef, useState } from 'react';
import { ArrowUp, Square } from 'lucide-react';

export default function ChatInput({ onSend, onStop, generating, disabled, suggestedValue }) {
  const [value, setValue] = useState('');
  const textareaRef = useRef(null);

  useEffect(() => {
    if (!suggestedValue) return;
    setValue(suggestedValue);
    textareaRef.current?.focus();
  }, [suggestedValue]);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 180)}px`;
  }, [value]);

  const submit = (event) => {
    event.preventDefault();
    if (generating) return;
    const text = value.trim();
    if (!text) return;
    onSend(text);
    setValue('');
  };

  return (
    <div className="composer-area">
      <form className="composer" onSubmit={submit}>
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              submit(event);
            }
          }}
          placeholder="Message HOC AI..."
          aria-label="Message HOC AI"
          rows={1}
          disabled={disabled || generating}
        />
        {generating ? (
          <button className="send-button stop-button" type="button" onClick={onStop} aria-label="Stop generating" title="Stop generating"><Square size={15} fill="currentColor" /></button>
        ) : (
          <button className="send-button" type="submit" disabled={!value.trim() || disabled} aria-label="Send message" title="Send message"><ArrowUp size={19} /></button>
        )}
      </form>
      <p className="composer-hint">HOC AI can make mistakes. Check important information. <span>Enter to send · Shift + Enter for a new line</span></p>
    </div>
  );
}
