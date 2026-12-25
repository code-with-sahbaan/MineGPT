import { useEffect, useRef } from 'react';
import { Box, CircularProgress, Link, Sheet, Typography } from '@mui/joy';
import Markdown from './Markdown';
import type { Message } from './types';

export default function ChatArea({ messages, busy }: { messages: Message[]; busy: boolean }) {
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' });
  }, [messages, busy]);

  return (
    <Box sx={{ flex: 1, overflowY: 'auto', px: 2 }}>
      <Box sx={{ maxWidth: 768, mx: 'auto', display: 'flex', flexDirection: 'column', gap: 2, py: 2 }}>
        {messages.length === 0 && !busy && (
          <Typography level="h3" textAlign="center" mt="20vh">What can I help with?</Typography>
        )}
        {messages.map((m) => (
          <Sheet
            key={m.id}
            variant={m.role === 'user' ? 'soft' : 'plain'}
            sx={{
              alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: m.role === 'user' ? '85%' : '100%',
              minWidth: 0,
              borderRadius: 'xl',
              px: 2,
              py: 1,
            }}
          >
            {m.attachments?.map((a) => (
              <Link key={a.url} href={a.url} download={a.name} display="block">{a.name}</Link>
            ))}
            {m.role === 'assistant' ? (
              <Markdown text={m.content} />
            ) : (
              <Typography sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{m.content}</Typography>
            )}
          </Sheet>
        ))}
        {busy && messages[messages.length - 1]?.role !== 'assistant' && <CircularProgress size="sm" aria-label="Waiting for reply" />}
        <div ref={end} />
      </Box>
    </Box>
  );
}
