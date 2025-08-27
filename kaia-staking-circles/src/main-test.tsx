import React from 'react';
import ReactDOM from 'react-dom/client';
import AppTest from './App-Test';
import './styles/index.css';
import './utils/i18n';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppTest />
  </React.StrictMode>
);