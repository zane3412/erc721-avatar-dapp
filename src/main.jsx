import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import AvatarDapp from './AvatarDapp.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AvatarDapp />
  </StrictMode>,
)
