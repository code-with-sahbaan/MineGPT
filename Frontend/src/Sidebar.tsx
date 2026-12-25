import { Box, Button, List, ListItem, ListItemButton, Typography } from '@mui/joy';
import AddIcon from '@mui/icons-material/Add';
import type { ChatSummary } from './types';

interface Props {
  chats: ChatSummary[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
}

export default function Sidebar({ chats, activeId, onSelect, onNew }: Props) {
  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', p: 1.5, gap: 1.5, bgcolor: 'background.level1' }}>
      <Button variant="outlined" color="neutral" startDecorator={<AddIcon />} onClick={onNew}>
        New chat
      </Button>
      <List size="sm" sx={{ overflowY: 'auto', '--ListItem-radius': '8px' }}>
        {chats.length === 0 && (
          <Typography level="body-sm" sx={{ px: 1 }}>Your chats will appear here.</Typography>
        )}
        {chats.map((c) => (
          <ListItem key={c.id}>
            <ListItemButton selected={c.id === activeId} onClick={() => onSelect(c.id)}>
              <Typography noWrap level="body-sm" textColor="text.primary">{c.title}</Typography>
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );
}
