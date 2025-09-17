import React, { createContext } from 'react';
// import { collection, onSnapshot } from 'firebase/firestore';

// import { db } from '../firebase'; // путь к firebase.js

export const CalendarContext = createContext();

// const toMinutes = (timeStr) => {
//   if (!timeStr || typeof timeStr !== 'string') {
//     return 0; // или выбросить ошибку, или вернуть null
//   }
//   const [hours, minutes] = timeStr.split(':').map(Number);
//   return hours * 60 + minutes;
// };

export const CalendarProvider = ({ children }) => {
  // const [allTotal, setAllTotal] = useState(0);
  // const [firebaseData, setFirebaseData] = useState({});

  // const [myData, setMyData] = useState(() => {
  //   const save = localStorage.getItem('calendar');
  //   return save ? JSON.parse(save) : {};
  // });

  // useEffect(() => {
  //   localStorage.setItem('calendar', JSON.stringify(myData));
  // }, [myData]);

  // useEffect(() => {
  //   const unsubscribe = onSnapshot(collection(db, 'appointments'), (querySnapshot) => {
  //     const data = {};
  //     querySnapshot.forEach((doc) => {
  //       data[doc.id] = { ...doc.data(), id: doc.id };
  //     });
  //     setFirebaseData(data);
  //   });
  //   return () => unsubscribe();
  // }, []); // пустой массив зависимостей — загрузка при монтировании

  // useEffect(() => {
  //   let totalHourSessions = 0;
  //   let totalHalfHourSessions = 0;

  //   const entries = Object.values(firebaseData);

  //   entries.forEach((item) => {
  //     const duration = toMinutes(item.endTime) - toMinutes(item.startTime);

  //     if (duration % 90 === 0) {
  //       totalHalfHourSessions += duration / 90;
  //     } else if (duration % 60 === 0) {
  //       totalHourSessions += duration / 60;
  //     }
  //   });

  //   setAllTotal(totalHourSessions + totalHalfHourSessions);
  // }, [firebaseData]);

  // console.log({ allTotal });

  return <CalendarContext.Provider value={{}}>{children}</CalendarContext.Provider>;
};
