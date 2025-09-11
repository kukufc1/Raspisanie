import React, { createContext, useState, useEffect } from 'react';

export const CalendarContext = createContext();

export const CalendarProvider = ({ children }) => {
  const [myData, setMyData] = useState(() => {
    const save = localStorage.getItem('calendar');
    return save ? JSON.parse(save) : {};
  });

  useEffect(() => {
    localStorage.setItem('calendar', JSON.stringify(myData));
  }, [myData]);

  const removeEntry = (id) => {
    setMyData((prevData) => {
      const newData = { ...prevData };
      delete newData[id];
      return newData;
    });
  };
  return <CalendarContext.Provider value={{ myData, setMyData, removeEntry }}>{children}</CalendarContext.Provider>;
};
