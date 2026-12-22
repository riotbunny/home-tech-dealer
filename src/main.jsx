import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { connectPhoneTracking } from './services/phoneTracking'
import { initializeVisitorAnalytics } from './services/visitorAnalytics'
import { initializeAdAttribution } from './services/adAttribution'

// Capture the landing URL and Facebook campaign before location suggestions run.
initializeAdAttribution();
initializeVisitorAnalytics();

const disconnectPhoneTracking = connectPhoneTracking(document.getElementById('root'));
if (import.meta.hot) import.meta.hot.dispose(disconnectPhoneTracking);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
