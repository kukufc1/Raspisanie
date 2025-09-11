import React, { createContext, useState, useEffect } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';

import { auth } from '../firebase'; // импортируйте инициализированный auth из вашего Firebase файла

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null); // текущий пользователь или null
  const [loading, setLoading] = useState(true); // состояние загрузки для проверки авторизации

  useEffect(() => {
    // подписываемся на изменения состояния аутентификации
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    // отписка при размонтировании
    return () => unsubscribe();
  }, []);

  const login = (email, password) => {
    // Возвращаем Promise для удобства (например, в компонентах)
    return auth.signInWithEmailAndPassword(email, password);
  };

  const logout = () => {
    return signOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
