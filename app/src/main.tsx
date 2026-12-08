import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import CharacterSheet from './pages/CharacterSheet.tsx'

// ?characters=1 이면 캐릭터 시트(개발용)를 보여준다
const showSheet = new URLSearchParams(window.location.search).get('characters') === '1'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {showSheet ? <CharacterSheet /> : <App />}
  </StrictMode>,
)
