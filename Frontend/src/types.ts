export interface Attachment { name: string; url: string; type: string }
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  attachments?: Attachment[];
}
export interface ChatSummary { id: string; title: string }
