import { useEffect, useRef, useState } from 'react';
import { Box, Chip, ChipDelete, IconButton, Sheet, Textarea, Typography } from '@mui/joy';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import MicIcon from '@mui/icons-material/Mic';
import StopIcon from '@mui/icons-material/Stop';
import SendIcon from '@mui/icons-material/ArrowUpward';

interface Props {
  busy: boolean;
  onSend: (text: string, files: File[]) => Promise<{ text: string; files: File[] } | null>;
}

export default function Composer({ busy, onSend }: Props) {
  const [text, setText] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);
  const recognition = useRef<any>(null);
  const canSend = !busy && !recording && (text.trim() !== '' || files.length > 0);

  useEffect(() => () => recognition.current?.abort(), []);

  // Speech-to-text in the browser, since the backend does not accept audio
  const toggleRecording = () => {
    if (recording) {
      recognition.current?.stop();
      return;
    }
    const w = window as any;
    const Speech = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Speech) {
      setError('Voice input is not supported in this browser. Try Chrome, Edge or Safari.');
      return;
    }
    setError('');
    const rec = new Speech();
    rec.continuous = true;
    rec.lang = navigator.language;
    rec.onresult = (e: any) => {
      const heard = Array.from(e.results as ArrayLike<any>)
        .slice(e.resultIndex)
        .map((r) => r[0].transcript)
        .join('');
      setText((prev) => `${prev} ${heard}`.trim());
    };
    rec.onerror = () => setError('Voice input stopped. Check microphone access and your connection.');
    rec.onend = () => setRecording(false);
    recognition.current = rec;
    rec.start();
    setRecording(true);
  };

  const submit = async () => {
    if (!canSend) return;
    const draft = { text: text.trim(), files };
    setText('');
    setFiles([]);
    setError('');
    const unsent = await onSend(draft.text, draft.files);
    if (unsent) {
      setText(unsent.text);
      setFiles(unsent.files);
    }
  };

  return (
    <Box sx={{ width: '100%', maxWidth: 768, mx: 'auto', p: 2 }}>
      {error && <Typography level="body-sm" color="danger" role="alert" mb={1}>{error}</Typography>}
      <Sheet variant="outlined" sx={{ borderRadius: 24, p: 1 }}>
        {files.length > 0 && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, p: 1 }}>
            {files.map((f, i) => (
              <Chip
                key={`${f.name}-${i}`}
                endDecorator={
                  <ChipDelete aria-label={`Remove ${f.name}`} onDelete={() => setFiles(files.filter((_, n) => n !== i))} />
                }
              >
                {f.name}
              </Chip>
            ))}
          </Box>
        )}
        <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 0.5 }}>
          <input
            ref={fileInput}
            type="file"
            multiple
            accept=".pdf,.docx,.txt,.md,.py,.csv"
            hidden
            onChange={(e) => {
              const picked = Array.from(e.target.files ?? []);
              setFiles((prev) => [...prev, ...picked]);
              e.target.value = '';
            }}
          />
          <IconButton aria-label="Attach files" onClick={() => fileInput.current?.click()}>
            <AttachFileIcon />
          </IconButton>
          <Textarea
            variant="plain"
            placeholder={recording ? 'Listening…' : 'Send a message'}
            maxRows={6}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                void submit();
              }
            }}
            sx={{ flex: 1, bgcolor: 'transparent', '--Textarea-focusedThickness': '0px' }}
          />
          <IconButton
            aria-label={recording ? 'Stop recording' : 'Record voice'}
            color={recording ? 'danger' : 'neutral'}
            variant={recording ? 'solid' : 'plain'}
            onClick={toggleRecording}
          >
            {recording ? <StopIcon /> : <MicIcon />}
          </IconButton>
          <IconButton aria-label="Send" variant="solid" color="primary" disabled={!canSend} onClick={submit} sx={{ borderRadius: '50%' }}>
            <SendIcon />
          </IconButton>
        </Box>
      </Sheet>
    </Box>
  );
}
