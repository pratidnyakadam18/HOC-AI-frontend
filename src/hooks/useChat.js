import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createChat as createChatRequest,
  deleteChat as deleteChatRequest,
  getChat,
  listChats,
  renameChat as renameChatRequest,
  streamMessage,
} from '../services/chatService.js';
import { getApiError } from '../services/apiClient.js';

const temporaryId = () => `local-${Date.now()}-${Math.random().toString(36).slice(2)}`;

export default function useChat(initialChatId) {
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [chatTitle, setChatTitle] = useState('');
  const [loadingChats, setLoadingChats] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [pageError, setPageError] = useState('');
  const controllerRef = useRef(null);
  const activeChatRef = useRef(activeChatId);
  const skipNextLoadRef = useRef(null);

  useEffect(() => {
    activeChatRef.current = activeChatId;
  }, [activeChatId]);

  const refreshChats = useCallback(async () => {
    const result = await listChats();
    setChats([...result].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)));
    return result;
  }, []);

  useEffect(() => {
    let mounted = true;
    listChats()
      .then((result) => {
        if (!mounted) return;
        setChats([...result].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)));
        const initialChat = result.find((chat) => chat.id === initialChatId) || result[0];
        if (initialChat) setActiveChatId(initialChat.id);
      })
      .catch((error) => {
        if (mounted) setPageError(getApiError(error));
      })
      .finally(() => {
        if (mounted) setLoadingChats(false);
      });
    return () => {
      mounted = false;
      controllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!activeChatId) {
      setMessages([]);
      setChatTitle('');
      return undefined;
    }
    if (skipNextLoadRef.current === activeChatId) {
      skipNextLoadRef.current = null;
      setMessages([]);
      setChatTitle('New chat');
      setLoadingMessages(false);
      return undefined;
    }
    let current = true;
    setLoadingMessages(true);
    setMessages([]);
    getChat(activeChatId)
      .then((chat) => {
        if (!current) return;
        if (controllerRef.current) return;
        setMessages(chat.messages || []);
        setChatTitle(chat.title || 'New chat');
        setChats((previous) => previous.map((item) => item.id === chat.id ? { ...item, ...chat } : item));
        setPageError('');
      })
      .catch((error) => {
        if (current) setPageError(getApiError(error));
      })
      .finally(() => {
        if (current) setLoadingMessages(false);
      });
    return () => {
      current = false;
    };
  }, [activeChatId]);

  const openChat = useCallback((chatId) => {
    controllerRef.current?.abort();
    controllerRef.current = null;
    setGenerating(false);
    setPageError('');
    setActiveChatId(chatId);
  }, []);

  const createChat = useCallback(async () => {
    try {
      setPageError('');
      controllerRef.current?.abort();
      controllerRef.current = null;
      setGenerating(false);
      const chat = await createChatRequest();
      setChats((previous) => [chat, ...previous.filter((item) => item.id !== chat.id)]);
      skipNextLoadRef.current = chat.id;
      setActiveChatId(chat.id);
      return chat.id;
    } catch (error) {
      setPageError(getApiError(error));
      return null;
    }
  }, []);

  const renameChat = useCallback(async (chatId, title) => {
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    try {
      const updated = await renameChatRequest(chatId, cleanTitle);
      setChats((previous) => previous.map((chat) => chat.id === chatId ? { ...chat, ...updated } : chat));
      if (activeChatRef.current === chatId) setChatTitle(updated.title);
    } catch (error) {
      setPageError(getApiError(error));
    }
  }, []);

  const deleteChat = useCallback(async (chatId) => {
    try {
      await deleteChatRequest(chatId);
      const remaining = chats.filter((chat) => chat.id !== chatId);
      setChats(remaining);
      if (activeChatRef.current === chatId) {
        controllerRef.current?.abort();
        controllerRef.current = null;
        setGenerating(false);
        setActiveChatId(remaining[0]?.id || null);
        if (!remaining.length) {
          setMessages([]);
          setChatTitle('');
        }
      }
    } catch (error) {
      setPageError(getApiError(error));
    }
  }, [chats]);

  const runStream = useCallback(async (chatId, { message, assistantId, regenerate = false }) => {
    const controller = new AbortController();
    controllerRef.current = controller;
    setGenerating(true);
    setPageError('');
    try {
      await streamMessage(chatId, message, {
        signal: controller.signal,
        regenerate,
        onToken: (text) => {
          setMessages((previous) => previous.map((item) =>
            item.id === assistantId ? { ...item, content: (item.content || '') + text } : item));
        },
        onDone: (finalMessage) => {
          if (finalMessage?.content) {
            setMessages((previous) => previous.map((item) =>
              item.id === assistantId ? { ...item, ...finalMessage } : item));
          }
        },
      });
      try {
        await refreshChats();
        if (activeChatRef.current === chatId) {
          const chat = await getChat(chatId);
          setMessages(chat.messages || []);
          setChatTitle(chat.title || 'New chat');
        }
      } catch (error) {
        setPageError(getApiError(error));
      }
    } catch (error) {
      if (error.name === 'AbortError') {
        setMessages((previous) => previous.map((item) =>
          item.id === assistantId ? { ...item, interrupted: true } : item));
      } else {
        const friendly = error.status === 429
          ? 'You’ve hit the request limit. Please wait a moment and try again.'
          : error.status >= 500
            ? 'The HOC AI server had a problem. Please try again shortly.'
            : error instanceof TypeError
              ? getApiError(error)
            : error.message || getApiError(error);
        setMessages((previous) => previous.map((item) =>
          item.id === assistantId
            ? { ...item, error: friendly, retryWithRegenerate: Boolean(error.streamError) }
            : item));
      }
    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null;
        setGenerating(false);
      }
    }
  }, [refreshChats]);

  const sendMessage = useCallback(async (text) => {
    const content = text.trim();
    if (!content || controllerRef.current) return;
    let chatId = activeChatRef.current;
    if (!chatId) {
      chatId = await createChat();
      if (!chatId) return;
    }
    const userId = temporaryId();
    const assistantId = temporaryId();
    setMessages((previous) => [
      ...previous,
      { id: userId, role: 'user', content },
      { id: assistantId, role: 'assistant', content: '' },
    ]);
    await runStream(chatId, { message: content, assistantId });
  }, [createChat, runStream]);

  const retryMessage = useCallback(async (assistantId) => {
    if (controllerRef.current) return;
    const failedIndex = messages.findIndex((message) => message.id === assistantId);
    const lastUserMessage = messages.slice(0, failedIndex).reverse().find((message) => message.role === 'user');
    if (!lastUserMessage) return;
    setMessages((previous) => previous.map((message) =>
      message.id === assistantId ? { ...message, content: '', error: '', interrupted: false } : message));
    const failedMessage = messages[failedIndex];
    await runStream(activeChatId, failedMessage.retryWithRegenerate
      ? { assistantId, regenerate: true }
      : { message: lastUserMessage.content, assistantId });
  }, [activeChatId, messages, runStream]);

  const regenerate = useCallback(async () => {
    if (!activeChatId || controllerRef.current) return;
    const latestAssistant = [...messages].reverse().find((message) => message.role === 'assistant');
    const assistantId = latestAssistant?.id || temporaryId();
    if (latestAssistant) {
      setMessages((previous) => previous.map((message) =>
        message.id === assistantId ? { ...message, content: '', error: '', interrupted: false } : message));
    } else {
      setMessages((previous) => [...previous, { id: assistantId, role: 'assistant', content: '' }]);
    }
    await runStream(activeChatId, { assistantId, regenerate: true });
  }, [activeChatId, messages, runStream]);

  const stopGeneration = useCallback(() => controllerRef.current?.abort(), []);
  const retryLoad = useCallback(async () => {
    setPageError('');
    setLoadingChats(true);
    try {
      const result = await refreshChats();
      if (activeChatRef.current) {
        const chat = await getChat(activeChatRef.current);
        setMessages(chat.messages || []);
        setChatTitle(chat.title || 'New chat');
      } else if (result.length) {
        setActiveChatId(result[0].id);
      }
    } catch (error) {
      setPageError(getApiError(error));
    } finally {
      setLoadingChats(false);
    }
  }, [refreshChats]);

  return {
    chats, activeChatId, messages, chatTitle, loadingChats, loadingMessages, generating,
    pageError, openChat, createChat, renameChat, deleteChat, sendMessage, retryMessage,
    regenerate, stopGeneration, retryLoad,
  };
}
