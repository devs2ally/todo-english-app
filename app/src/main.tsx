import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// 글꼴을 앱에 넣어서 오프라인에서도 같은 글꼴로 보인다(한글·영문만)
import '@fontsource/gowun-dodum/korean-400.css'
import '@fontsource/gowun-dodum/latin-400.css'
import './index.css'
import App from './App.tsx'
import { requestPersistentStorage } from './lib/persist'
import { startSync } from './lib/sync'
import { isDemoMode } from './lib/demo'
import CharacterSheet from './pages/CharacterSheet.tsx'

// ?characters=1 이면 캐릭터 시트(개발용)를 보여준다
const showSheet = new URLSearchParams(window.location.search).get('characters') === '1'

void requestPersistentStorage()
if (!isDemoMode()) startSync()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {showSheet ? <CharacterSheet /> : <App />}
  </StrictMode>,
)
