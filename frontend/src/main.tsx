// src/main.tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.tsx'
import './index.css'
import { DemoStateProvider } from './demoState'

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <BrowserRouter>
      <DemoStateProvider>
        <App />
      </DemoStateProvider>
    </BrowserRouter>
  </React.StrictMode>,
)

