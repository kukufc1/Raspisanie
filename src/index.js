import React from 'react';
import ReactDOM from 'react-dom/client';

import { AuthProvider } from '../src/components/AuthContext/AuthContext';

import './index.css';
import App from './components/App/App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <AuthProvider>
    <App />
  </AuthProvider>
);
