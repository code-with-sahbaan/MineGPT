import { useRef, useState, type ComponentPropsWithoutRef, type ReactElement } from 'react';
import ReactMarkdown, { type ExtraProps } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { Box, Button, Sheet, Typography } from '@mui/joy';
import 'highlight.js/styles/github-dark.css';

function CodeBlock({ children, node: _node, ...props }: ComponentPropsWithoutRef<'pre'> & ExtraProps) {
  const ref = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);
  const className = (children as ReactElement<{ className?: string }>)?.props?.className ?? '';
  const language = /language-(\S+)/.exec(className)?.[1] ?? 'code';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(ref.current?.textContent ?? '');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Sheet sx={{ my: 1.5, borderRadius: 'md', overflow: 'hidden', bgcolor: '#0d1117' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 2, py: 0.5, bgcolor: '#2f2f2f' }}>
        <Typography level="body-xs" textColor="#ddd">{language}</Typography>
        <Button size="sm" variant="plain" color="neutral" onClick={copy} sx={{ color: '#ddd', '&:hover': { bgcolor: '#444' } }}>
          {copied ? 'Copied' : 'Copy'}
        </Button>
      </Box>
      <pre ref={ref} {...props}>{children}</pre>
    </Sheet>
  );
}

const styles = {
  lineHeight: 1.7,
  overflowWrap: 'anywhere',
  '& > :first-of-type': { mt: 0 },
  '& > :last-child': { mb: 0 },
  '& pre': { m: 0, overflowX: 'auto', fontSize: 14, overflowWrap: 'normal' },
  '& pre code.hljs, & pre code': { display: 'block', p: 2 },
  '& :not(pre) > code': { bgcolor: 'background.level2', borderRadius: 4, px: 0.6, fontSize: '0.9em' },
  '& table': { display: 'block', overflowX: 'auto', borderCollapse: 'collapse' },
  '& th, & td': { border: '1px solid', borderColor: 'divider', px: 1.5, py: 0.5 },
  '& blockquote': { m: 0, pl: 2, borderLeft: '3px solid', borderColor: 'divider' },
} as const;

export default function Markdown({ text }: { text: string }) {
  return (
    <Box sx={styles}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]} components={{ pre: CodeBlock }}>
        {text}
      </ReactMarkdown>
    </Box>
  );
}
