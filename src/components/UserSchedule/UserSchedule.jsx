import React from 'react';
import { useContext, useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';

import { AuthContext } from '../AuthContext/AuthContext';
import { db } from '../firebase'; // путь к firebase.js

import '../UserSchedule/UserSchedule.css';

const UserSchedule = () => {
  const { user } = useContext(AuthContext);
  const [firebaseData, setFirebaseData] = useState({});

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'appointments'), (querySnapshot) => {
      const data = {};
      querySnapshot.forEach((doc) => {
        data[doc.id] = { ...doc.data(), id: doc.id };
      });
      setFirebaseData(data);
    });
    return () => unsubscribe();
  }, []); // пустой массив зависимостей — загрузка при монтировании

  const myData = firebaseData;

  const currentUserEmail = user ? user.email : null; // например, ключ 'userEmail'
  const userEntries = Object.values(myData).filter((entry) => entry.email === currentUserEmail);
  const sortedEntries = [...userEntries].sort((a, b) => new Date(a.date) - new Date(b.date));

  if (userEntries.length === 0) {
    return <p>Нет записей</p>;
  }
  return (
    <div className="wrapper__raspisanie">
      <h2>Ваше рассписание:</h2>
      <div className="raspisanie">
        {sortedEntries.map((entry) => (
          <div key={entry.id} className="entry">
            <h4>Запись на {entry.date}</h4>
            <p>Фамилия: {entry.surname}</p>
            <p>
              Время: {entry.startTime} - {entry.endTime}
            </p>
          </div>
        ))}
      </div>
      <button onClick={() => window.history.back()}>Назад</button>
    </div>
  );
};

export default UserSchedule;
