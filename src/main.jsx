
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

import App from './App.jsx';
import { SimProvider } from './contexts/SimContext.jsx';
import { AuthProvider } from './contexts/AuthContext.jsx';

import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <SimProvider>
          <App />
        </SimProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
