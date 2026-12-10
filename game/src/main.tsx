import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { GameProvider } from './engine/store';
import { case001ByLang } from './cases/case001';
import App from './App';
import './styles/base.css';
import './styles/room.css';
import './styles/docs.css';
import './styles/tools.css';
import './styles/rtl.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GameProvider cases={case001ByLang}>
      <App />
    </GameProvider>
  </StrictMode>,
);
