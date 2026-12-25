import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { CssBaseline, CssVarsProvider } from '@mui/joy';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CssVarsProvider>
      <CssBaseline />
      <App />
    </CssVarsProvider>
  </StrictMode>,
);
