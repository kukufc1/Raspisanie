import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';

import { CalendarContext } from '../CalendarContext/CalendarContext';
import { AuthContext } from '../AuthContext/AuthContext';

import '../Calendar/Calendar.css';

const Calendar = () => {
  const nav = useNavigate();
  const { myData, removeEntry } = useContext(CalendarContext);
  const dataArray = myData ? Object.values(myData) : [];
  const { logout } = useContext(AuthContext);

  const saveUsername = localStorage.getItem('username');

  const handleDelete = (id) => {
    const entry = myData[id];
    const entryDate = new Date(entry.date);
    const now = new Date();

    // Разница в миллисекундах между датой записи и текущим временем
    const diffInMs = entryDate - now;

    // Переводим миллисекунды в часы
    const hoursDiff = diffInMs / (1000 * 60 * 60);

    if (hoursDiff > 24) {
      if (entry.email === saveUsername) {
        removeEntry(id);
      } else {
        alert('Нет прав на удаление этого элемента');
      }
    } else {
      alert('Удаление недоступно: осталось менее 24 часов до наступления даты');
    }
  };

  const handleLogout = () => {
    logout();
  };

  console.log(dataArray);

  const OpenModal = () => {
    nav('/modal');
  };
  const OpenReg = () => {
    nav('/reg');
  };
  const OpenLogin = () => {
    nav('/login');
  };
  const OpenUserList = () => {
    nav('/admin');
  };
  const UserCalendar = () => {
    nav('/userCalendar');
  };

  //форматирование даты
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const options = { weekday: 'long', day: '2-digit', month: 'short' };
    return date.toLocaleDateString(undefined, options);
  };
  // Группировка по дням недели
  const groupByWeekday = (data) => {
    const grouped = {};
    data.forEach((entry) => {
      const date = new Date(entry.date);
      const weekday = date.toLocaleDateString(undefined, { weekday: 'long' });
      if (!grouped[weekday]) {
        grouped[weekday] = [];
      }
      grouped[weekday].push(entry);
    });
    return grouped;
  };
  const weekdayGroups = groupByWeekday(dataArray); // Для дней

  return (
    <div className="calendar">
      <div className="modal__btn">
        <button onClick={OpenModal}>Запись</button>
      </div>
      <div className="modal__btn">
        <button onClick={OpenReg}>Регистрация</button>
      </div>
      <div className="modal__btn">
        <button onClick={OpenLogin}>Вход</button>
      </div>
      <div className="modal__btn">
        <button onClick={handleLogout}>Выход</button>
      </div>
      <div className="modal__btn">
        <button onClick={OpenUserList}>Админ панель</button>
      </div>
      <div className="modal__btn">
        <button onClick={UserCalendar}>User панель</button>
      </div>

      <div className="wrapper">
        {/* Отображение по дням недели */}
        <div>
          <h2>По дням недели</h2>
        </div>
        {Object.entries(weekdayGroups).map(([day, entries]) => (
          <div key={day} className="day-group">
            <div>
              <h2>{day}</h2>
            </div>
            {entries.map((entry) => (
              <div key={entry.id} className="slot">
                <strong>Family:</strong> {entry.surname}
                <strong>Date:</strong> {formatDate(entry.date)}
                <strong>Time:</strong> {entry.startTime} - {entry.endTime}
                {/* Кнопка удалить */}
                <button onClick={() => handleDelete(entry.id)}>Удалить</button>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Calendar;
