import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <header>
      <div id="navContainer">
        <img id="logo" src="src\assets\horizontallogo.svg" />

        <nav id="navigator" aria-label="เมนูหลัก">
          <a href="#coffees">รายการกาแฟ</a>
          <a href="#order">การสั่งซื้อ</a>
        </nav>
      </div>
    </header>

    <App />
  </StrictMode>,
)
