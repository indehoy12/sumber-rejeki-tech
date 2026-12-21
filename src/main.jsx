import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { LanguageProvider } from './contexts/LanguageContext.jsx'
import { initAnalytics } from './analytics.js'

document.querySelectorAll('[data-srt]').forEach((el) => el.remove())
if (!/^\/admin(?:\/|$)/.test(location.pathname)) initAnalytics()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </React.StrictMode>,
)
