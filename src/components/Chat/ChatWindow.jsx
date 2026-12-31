import { useState } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import WelcomeScreen from './WelcomeScreen.jsx';
import MessageList from './MessageList.jsx';
import ChatInput from './ChatInput.jsx';

export default function ChatWindow({
  activeChatId, messages, loadingChats, loadingMessages, generating, pageError,
  sendMessage, retryMessage, regenerate, stopGeneration, retryLoad,
}) {
  const [draftPrompt, setDraftPrompt] = useState('');
  const isWelcome = !activeChatId && messages.length === 0;

  return (
    <div className="chat-workspace">
      {pageError && (
        <div className="error-banner" role="alert">
          <AlertCircle size={17} /><span>{pageError}</span>
          <button onClick={retryLoad} aria-label="Retry loading"><RefreshCw size={15} /> Retry</button>
        </div>
      )}
      {isWelcome && !loadingChats ? (
        <WelcomeScreen onSuggestion={setDraftPrompt} />
      ) : (
        <div className="conversation-area">
          {loadingChats || loadingMessages ? (
            <div className="loading-state"><span className="loading-spinner" /> Loading conversation...</div>
          ) : messages.length === 0 && !pageError ? (
            <WelcomeScreen onSuggestion={setDraftPrompt} />
          ) : (
            <MessageList messages={messages} generating={generating} onRetry={retryMessage} onRegenerate={regenerate} />
          )}
        </div>
      )}
      <ChatInput
        onSend={(text) => { setDraftPrompt(''); sendMessage(text); }}
        onStop={stopGeneration}
        generating={generating}
        disabled={loadingChats || loadingMessages}
        suggestedValue={draftPrompt}
      />
    </div>
  );
}
