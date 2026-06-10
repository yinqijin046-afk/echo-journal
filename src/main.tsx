import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { App } from './App';
import { ToastProvider } from './components/ui/Toast';
import { ThemeToggle } from './components/ui/ThemeToggle';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <HashRouter>
        <ToastProvider>
          <App />
          <ThemeToggle />
        </ToastProvider>
      </HashRouter>
    </ThemeProvider>
  </StrictMode>
);
