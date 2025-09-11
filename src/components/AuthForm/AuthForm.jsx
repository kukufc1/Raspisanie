import React, { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';

import { auth } from '../firebase'; // <-- импортируйте auth из вашего файла инициализации

import './AuthForm.css';

const AuthForm = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      await signInWithEmailAndPassword(auth, formData.email, formData.password);
      setMessage('Вход выполнен успешно!');
      navigate('/userCalendar');
    } catch (error) {
      switch (error.code) {
        case 'auth/user-not-found':
          setMessage('Пользователь не найден');
          break;
        case 'auth/wrong-password':
          setMessage('Неверный пароль');
          break;
        case 'auth/invalid-email':
          setMessage('Неверный формат email');
          break;
        default:
          setMessage(error.message || 'Ошибка входа');
      }
    } finally {
      setLoading(false);
      console.log({ formData });
    }
  };

  return (
    <div className="logForm">
      <h2>Войдите</h2>
      <form onSubmit={handleLogin}>
        <div>
          <label>Email:</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            autoComplete="username"
          />
        </div>

        <div>
          <label>Пароль:</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
            autoComplete="current-password"
          />
        </div>

        <div style={{ marginTop: '10px' }}>
          <button type="submit" disabled={loading}>
            {loading ? 'Вход...' : 'Войти'}
          </button>
        </div>
      </form>

      {message && <p>{message}</p>}
    </div>
  );
};

export default AuthForm;
