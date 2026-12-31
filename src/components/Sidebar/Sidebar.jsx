import { useMemo, useState } from 'react';
import { Clock3, MessageSquare, Pencil, Plus, Search, Trash2, X } from 'lucide-react';

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const now = new Date();
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export default function Sidebar({
  chats, activeChatId, collapsed, drawerOpen, onCloseDrawer,
  onNewChat, onSelectChat, onRename, onDelete,
}) {
  const [query, setQuery] = useState('');
  const filteredChats = useMemo(() => chats.filter((chat) =>
    (chat.title || 'New chat').toLowerCase().includes(query.trim().toLowerCase())),
  [chats, query]);

  const startRename = (chat) => {
    const title = window.prompt('Rename conversation', chat.title || 'New chat');
    if (title !== null && title.trim()) onRename(chat.id, title);
  };

  const confirmDelete = (chat) => {
    if (window.confirm(`Delete "${chat.title || 'New chat'}"? This cannot be undone.`)) onDelete(chat.id);
  };

  return (
    <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''} ${drawerOpen ? 'sidebar-drawer-open' : ''}`}>
      <div className="brand-row">
        <div className="brand-mark" aria-hidden="true"><span>H</span></div>
        {!collapsed && <div className="brand-copy"><strong>HOC AI</strong><span>Ideas into insight</span></div>}
        <button className="icon-button drawer-close" aria-label="Close sidebar" onClick={onCloseDrawer}><X size={18} /></button>
      </div>

      <button className={`new-chat-button ${collapsed ? 'new-chat-icon' : ''}`} onClick={onNewChat} title="New chat">
        <Plus size={18} /> {!collapsed && <span>New chat</span>}
      </button>

      {!collapsed && (
        <label className="search-box">
          <Search size={16} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search conversations" aria-label="Search conversations" />
          {query && <button aria-label="Clear search" onClick={() => setQuery('')}><X size={14} /></button>}
        </label>
      )}

      <div className="history-heading">{!collapsed && <><Clock3 size={14} /><span>Recent</span></>}</div>
      <nav className="chat-history" aria-label="Recent conversations">
        {filteredChats.map((chat) => (
          <div className={`history-item ${activeChatId === chat.id ? 'history-item-active' : ''}`} key={chat.id}>
            <button className="history-select" title={chat.title || 'New chat'} onClick={() => onSelectChat(chat.id)}>
              <MessageSquare size={16} />
              {!collapsed && <span className="history-label">{chat.title || 'New chat'}</span>}
            </button>
            {!collapsed && <span className="history-date">{formatDate(chat.updatedAt)}</span>}
            {!collapsed && (
              <div className="history-actions">
                <button aria-label={`Rename ${chat.title || 'conversation'}`} title="Rename" onClick={() => startRename(chat)}><Pencil size={14} /></button>
                <button aria-label={`Delete ${chat.title || 'conversation'}`} title="Delete" onClick={() => confirmDelete(chat)}><Trash2 size={14} /></button>
              </div>
            )}
          </div>
        ))}
        {!collapsed && filteredChats.length === 0 && (
          <p className="history-empty">{query ? 'No matching conversations' : 'Your conversations will appear here'}</p>
        )}
      </nav>

      {!collapsed && <div className="sidebar-footer"><div className="footer-avatar">H</div><div><strong>HOC AI</strong><span>Personal workspace</span></div></div>}
    </aside>
  );
}
