import React from 'react'
import ReactDOM from 'react-dom/client'
import ShortSharePinPage from './ShortSharePinPage'
import { initializeContrast } from '../../contrastPreference'
import '../../styles.css'

initializeContrast()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ShortSharePinPage />
  </React.StrictMode>,
)
