import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';

import { auth } from '../firebase';

const RegForm = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    username: '',
    password: '',
    repeatPassword: '',
  });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.repeatPassword) {
      setMessage('Пароли не совпадают');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);

      if (formData.username) {
        await updateProfile(userCredential.user, {
          displayName: formData.username,
        });
      }

      setMessage('Регистрация прошла успешно!');
      navigate('/userCalendar');
    } catch (error) {
      let errorMsg = 'Ошибка регистрации';
      if (error.code) {
        switch (error.code) {
          case 'auth/email-already-in-use':
            errorMsg = 'Этот email уже используется';
            break;
          case 'auth/invalid-email':
            errorMsg = 'Неверный формат email';
            break;
          case 'auth/weak-password':
            errorMsg = 'Пароль слишком слабый (минимум 6 символов)';
            break;
          default:
            errorMsg = error.message;
        }
      }
      setMessage(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Регистрация</h2>
      <form onSubmit={handleRegister}>
        <div>
          <label>Email:</label>
          <input type="email" name="email" value={formData.email} onChange={handleChange} required />
        </div>

        <div>
          <label>Username:</label>
          <input type="text" name="username" value={formData.username} onChange={handleChange} required />
        </div>

        <div>
          <label>Пароль:</label>
          <input type="password" name="password" value={formData.password} onChange={handleChange} required />
        </div>

        <div>
          <label>Подтверждение пароля:</label>
          <input
            type="password"
            name="repeatPassword"
            value={formData.repeatPassword}
            onChange={handleChange}
            required
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Регистрация...' : 'Регистрация'}
        </button>
      </form>

      {message && <p>{message}</p>}
    </div>
  );
};

export default RegForm;
