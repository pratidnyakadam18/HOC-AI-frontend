import { useEffect, useState } from 'react';
import { Menu, PanelLeftClose, PanelLeftOpen, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useChat from '../hooks/useChat.js';
import Sidebar from '../components/Sidebar/Sidebar.jsx';
import ChatWindow from '../components/Chat/ChatWindow.jsx';

export default function Home({ initialChatId }) {
  const chat = useChat(initialChatId);
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (initialChatId !== chat.activeChatId) chat.openChat(initialChatId || null);
  }, [initialChatId, chat.openChat]);

  useEffect(() => {
    const path = chat.activeChatId ? `/chat/${encodeURIComponent(chat.activeChatId)}` : '/';
    if (window.location.pathname !== path) navigate(path);
  }, [chat.activeChatId, navigate]);

  return (
    <main className="app-shell">
      <Sidebar
        chats={chat.chats}
        activeChatId={chat.activeChatId}
        collapsed={collapsed}
        drawerOpen={drawerOpen}
        onCloseDrawer={() => setDrawerOpen(false)}
        onNewChat={chat.createChat}
        onSelectChat={(id) => { chat.openChat(id); setDrawerOpen(false); }}
        onRename={chat.renameChat}
        onDelete={chat.deleteChat}
      />
      <section className="main-panel">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu" aria-label="Open menu" onClick={() => setDrawerOpen(true)}>
              <Menu size={19} />
            </button>
            <button
              className="icon-button desktop-collapse"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              onClick={() => setCollapsed((value) => !value)}
            >
              {collapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
            </button>
            <span className="topbar-title">{chat.activeChatId ? chat.chatTitle || 'HOC AI' : 'HOC AI'}</span>
          </div>
          <div className="topbar-status"><Sparkles size={14} /> AI assistant</div>
        </header>
        <ChatWindow {...chat} />
      </section>
      {drawerOpen && <button className="drawer-scrim" aria-label="Close menu" onClick={() => setDrawerOpen(false)} />}
    </main>
  );
}
