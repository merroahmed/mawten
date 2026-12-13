import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { StoreProvider } from './engine/store';
import App from './App';
import './styles/base.css';
import './styles/home.css';
import './styles/story.css';
import './styles/case.css';
import './styles/paper.css';
import './styles/board.css';
import './styles/verdict.css';
import './styles/level2.css';
import './styles/level3.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StoreProvider>
      <App />
    </StoreProvider>
  </StrictMode>,
);
