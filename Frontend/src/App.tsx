import { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { Box, Drawer, IconButton, Typography } from '@mui/joy';
import MenuIcon from '@mui/icons-material/Menu';
import { getHistory, listChats, streamChat, uploadDocument } from './api';
import Sidebar from './Sidebar';
import ChatArea from './ChatArea';
import Composer from './Composer';
import type { ChatSummary, Message } from './types';

export default function App() {
  const [chats, setChats] = useState<ChatSummary[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Record<string, Message[]>>({});
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    listChats().then(setChats).catch(() => setLoadError('Could not load chats. Reload to try again.'));
  }, []);

  const selectChat = async (id: string | null) => {
    setActiveId(id);
    setMenuOpen(false);
    setLoadError('');
    if (!id || messages[id]) return;
    try {
      const data = await getHistory(id);
      setMessages((prev) => ({ ...prev, [id]: data }));
    } catch {
      setLoadError('Could not load this chat. Select it again to retry.');
    }
  };

  // Resolves to whatever was not sent, so the composer can restore it
  const send = async (text: string, files: File[]) => {
    const chatId = activeId ?? crypto.randomUUID();
    const update = (fn: (list: Message[]) => Message[]) =>
      setMessages((prev) => ({ ...prev, [chatId]: fn(prev[chatId] ?? []) }));
    const add = (role: Message['role'], content: string, attachments?: Message['attachments']) => {
      const id = crypto.randomUUID();
      update((list) => [...list, { id, role, content, attachments }]);
      return id;
    };
    const append = (id: string, extra: string) =>
      update((list) => list.map((m) => (m.id === id ? { ...m, content: m.content + extra } : m)));

    setSendingId(chatId);
    setActiveId(chatId);
    setChats((prev) =>
      prev.some((c) => c.id === chatId)
        ? prev
        : [{ id: chatId, title: text.slice(0, 40) || 'Uploaded document' }, ...prev],
    );
    let uploaded = 0;
    try {
      for (const file of files) {
        const note = await uploadDocument(chatId, file);
        add('user', '', [{ name: file.name, type: file.type, url: URL.createObjectURL(file) }]);
        add('assistant', note);
        uploaded++;
      }
      if (!text) return null;
      const userId = add('user', text);
      let replyId = '';
      try {
        await streamChat(chatId, text, (token) => {
          if (!replyId) replyId = add('assistant', token);
          else append(replyId, token);
        });
      } catch (e) {
        // HTTP or network failure before any reply: give the text back
        if (!replyId && isAxiosError(e)) {
          update((list) => list.filter((m) => m.id !== userId));
          throw e;
        }
        add('assistant', `Error: ${e instanceof Error ? e.message : 'something went wrong'}`);
      }
      return null;
    } catch (e) {
      add('assistant', `Error: ${e instanceof Error ? e.message : 'something went wrong'}`);
      return { text, files: files.slice(uploaded) };
    } finally {
      setSendingId(null);
      listChats()
        .then((server) =>
          setChats((prev) => [...prev.filter((c) => !server.some((s) => s.id === c.id)), ...server]),
        )
        .catch(() => {});
    }
  };

  const sidebar = (
    <Sidebar chats={chats} activeId={activeId} onSelect={selectChat} onNew={() => selectChat(null)} />
  );
  const title = chats.find((c) => c.id === activeId)?.title ?? 'New chat';

  return (
    <Box sx={{ display: 'flex', height: '100dvh' }}>
      <Box sx={{ width: 260, flexShrink: 0, display: { xs: 'none', md: 'block' } }}>{sidebar}</Box>
      <Drawer open={menuOpen} onClose={() => setMenuOpen(false)}>{sidebar}</Drawer>
      <Box component="main" sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Box component="header" sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
          <IconButton aria-label="Open chat list" onClick={() => setMenuOpen(true)} sx={{ display: { md: 'none' } }}>
            <MenuIcon />
          </IconButton>
          <Typography level="title-md" noWrap>{title}</Typography>
        </Box>
        {loadError && <Typography color="danger" role="alert" p={2}>{loadError}</Typography>}
        <ChatArea
          messages={activeId ? messages[activeId] ?? [] : []}
          busy={sendingId !== null && sendingId === (activeId ?? 'new')}
        />
        <Composer busy={sendingId !== null} onSend={send} />
      </Box>
    </Box>
  );
}
