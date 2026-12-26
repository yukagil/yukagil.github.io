import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'

const container = document.getElementById('root')!

const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)

// 本番ビルドは scripts/prerender.js が #root に HTML を埋め込むのでハイドレート。
// dev サーバーでは #root が空なので通常マウント。
// プリレンダしてあるのは / だけ。それ以外の道（隠しページ）で開かれたときは、
// 埋め込まれた HTML と一致しないのでハイドレートせず描き直す。
if (container.hasChildNodes() && window.location.pathname === '/') {
  hydrateRoot(container, app)
} else {
  createRoot(container).render(app)
}
