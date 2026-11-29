import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/base.css';
import App from './App';
import { DataProvider } from './data/store';
import { ToastProvider } from './components/ui/Toast';
createRoot(document.getElementById('root')!).render(<React.StrictMode><DataProvider><ToastProvider><App /></ToastProvider></DataProvider></React.StrictMode>);
