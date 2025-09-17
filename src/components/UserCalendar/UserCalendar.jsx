import React, { useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { useSwipeable } from 'react-swipeable';

import { db } from '../firebase'; // путь к firebase.js
// import { CalendarContext } from '../CalendarContext/CalendarContext';
import { AuthContext } from '../AuthContext/AuthContext';

import '../UserCalendar/UserCalendar.css';

const generateTimeSlots = (start = '08:00', end = '20:00', stepMinutes = 30) => {
  const times = [];
  const [startH, startM] = start.split(':').map(Number);
  const [endH, endM] = end.split(':').map(Number);
  let currentMinutes = startH * 60 + startM;
  const endMinutes = endH * 60 + endM;

  while (currentMinutes <= endMinutes) {
    const h = Math.floor(currentMinutes / 60);
    const m = currentMinutes % 60;
    times.push(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`);
    currentMinutes += stepMinutes;
  }
  return times;
};

const isTimeInIntervals = (time, intervals) => {
  const [h, m] = time.split(':').map(Number);
  const timeMinutes = h * 60 + m;

  return intervals.some(({ start, end }) => {
    const [sH, sM] = start.split(':').map(Number);
    const [eH, eM] = end.split(':').map(Number);
    const startMinutes = sH * 60 + sM;
    const endMinutes = eH * 60 + eM;
    return timeMinutes >= startMinutes && timeMinutes <= endMinutes;
  });
};

const UserCalendar = () => {
  // const { myData, removeEntry } = useContext(CalendarContext);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [entryToDelete, setEntryToDelete] = useState(null);
  const { logout, isAuthenticated, user } = useContext(AuthContext);
  const [firebaseData, setFirebaseData] = useState({});
  const nav = useNavigate();

  const OpenLogin = () => {
    nav('/login');
  };
  const OpenReg = () => {
    nav('/reg');
  };

  const openRaspisanie = () => {
    nav('/raspisenie');
  };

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

  // Замените myData на firebaseData, либо сделайте слияние
  const myData = firebaseData;

  const timeSlots = generateTimeSlots();
  const today = new Date();
  // Смещение дней от сегодня
  const [dayOffset, setDayOffset] = useState(0);
  // Текущая страница пагинации (начинается с 0)
  const [page, setPage] = useState(0);
  const slotsPerPage = 5;

  // Получаем дату в формате YYYY-MM-DD по смещению
  const getDateByOffset = (offset) => {
    const d = new Date(today);
    d.setDate(d.getDate() + offset);
    return d.toISOString().split('T')[0];
  };

  const date = getDateByOffset(dayOffset);
  console.log({ date });

  const getIntervalsForDate = (date, myData) => {
    const entries = Object.values(myData);
    const filteredEntries = entries.filter((entry) => entry.date === date);
    return filteredEntries.map((entry) => ({
      start: entry.startTime,
      end: entry.endTime,
    }));
  };

  const intervalsForSelectedDate = getIntervalsForDate(date, myData);
  // Ваша функция toMinutes, если ее нет - добавьте
  const toMinutes = (timeStr) => {
    const [h, m] = timeStr.split(':').map(Number);
    return h * 60 + m;
  };

  // Вычисление общего количества "занятых" интервалов
  let totalHourSessions = 0;
  let totalHalfHourSessions = 0;

  // Предположим, что intervalsForSelectedDate содержит все интервалы
  // тут может понадобиться фильтрация, чтобы взять только те, что на активный день
  // В вашем случае это уже есть

  // Вычисляем длительность каждого интервала
  const differences = intervalsForSelectedDate.map((item) => {
    const startMinutes = toMinutes(item.start);
    const endMinutes = toMinutes(item.end);
    return endMinutes - startMinutes;
  });

  differences.forEach((duration) => {
    if (duration % 90 === 0) {
      totalHalfHourSessions += duration / 90;
    } else if (duration % 60 === 0) {
      totalHourSessions += duration / 60;
    }
  });

  const allTotal = totalHourSessions + totalHalfHourSessions;

  // Теперь, чтобы все тайм-слоты были в красном, можно добавить условие
  const allTimeDisabled = allTotal >= 4; // ваше условие

  console.log({ allTimeDisabled });

  // Пагинация по тайм-слотам
  const totalPages = Math.ceil(timeSlots.length / slotsPerPage);
  const currentSlots = timeSlots.slice(page * slotsPerPage, (page + 1) * slotsPerPage);

  // Обработчики переключения дней
  const goPrevDay = () => {
    setDayOffset((prev) => prev - 1);
    setPage(0); // сбрасываем страницу при смене даты
  };
  const goNextDay = () => {
    setDayOffset((prev) => prev + 1);
    setPage(0); // сбрасываем страницу при смене даты
  };

  // Обработчики переключения страниц пагинации
  const goPrevPage = () => {
    setPage((prev) => (prev > 0 ? prev - 1 : prev));
  };
  const goNextPage = () => {
    setPage((prev) => (prev < totalPages - 1 ? prev + 1 : prev));
  };

  const handlers = useSwipeable({
    onSwipedLeft: () => goNextPage(), // свайп влево — вперед по страницам
    onSwipedRight: () => goPrevPage(), // свайп вправо — назад по страницам
    preventDefaultTouchmoveEvent: true,
    trackMouse: true, // опционально — чтобы поддерживал и мышь
  });

  const currentUserEmail = user ? user.email : null; // например, ключ 'userEmail'

  // Функция для получения записи по времени и email
  const getEntryByTimeAndEmail = (time, date, myData, email) => {
    const entries = Object.values(myData);
    return entries.find(
      (entry) => entry.date === date && entry.email === email && time >= entry.startTime && time <= entry.endTime
    );
  };
  const deleteEntry = async (entryId) => {
    try {
      const entry = firebaseData[entryId];
      if (!entry) {
        alert('Запись не найдена');
        return;
      }

      const entryDate = new Date(entry.date);
      const now = new Date();
      const diffInMs = entryDate - now;
      const hoursDiff = diffInMs / (1000 * 60 * 60);

      if (hoursDiff > 24) {
        await deleteDoc(doc(db, 'appointments', entryId));
        setFirebaseData((prevData) => {
          const newData = { ...prevData };
          delete newData[entryId];
          return newData;
        });
        alert('Запись успешно удалена');
      } else {
        alert('Удаление недоступно: осталось менее 24 часов до наступления даты');
      }
    } catch (error) {
      console.error('Ошибка при удалении документа:', error);
      alert('Ошибка при удалении записи');
    }
  };

  const handleConfirmDelete = () => {
    if (entryToDelete && entryToDelete.id) {
      deleteEntry(entryToDelete.id);
      console.log('entryId:', entryToDelete.id, typeof entryToDelete.id);
    } else {
      console.error('entryToDelete не содержит id:', entryToDelete);
      alert('Ошибка: запись для удаления некорректна');
    }
    setShowConfirmModal(false);
    setEntryToDelete(null);
  };

  // const userEntries = Object.values(myData).filter((entry) => entry.email === currentUserEmail);

  const OpenModal = () => {
    nav('/modal');
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="userCalendar">
      <div className="modal__btn__auth">
        {!isAuthenticated ? (
          <>
            <div className="modal__btn">
              <button onClick={OpenReg}>Регистрация</button>
            </div>
            <div className="modal__btn">
              <button onClick={OpenLogin}>Вход</button>
            </div>
          </>
        ) : (
          <div className="modal__btn">
            <button onClick={handleLogout}>Выход</button>
          </div>
        )}
      </div>
      <div className="modal__btn">
        <button onClick={OpenModal}>Запись</button>
      </div>

      {showConfirmModal && (
        <div className="modal__overlay">
          <div className="modal__content">
            <p>Вы уверены, что хотите удалить эту запись?</p>
            <div className="modal-buttons">
              <button onClick={handleConfirmDelete}>Подтвердить</button>
              <button onClick={() => setShowConfirmModal(false)}>Отмена</button>
            </div>
          </div>
        </div>
      )}

      <div className="data">
        <button className="btn__data" onClick={goPrevDay}>
          ←
        </button>
        <span style={{ fontWeight: 'bold' }}>{date}</span>
        <button className="btn__data" onClick={goNextDay}>
          →
        </button>
      </div>

      <div className="userInfo">
        <div {...handlers} className="day">
          <div className="time">
            {currentSlots.map((time, index) => {
              const isInInterval = isTimeInIntervals(time, intervalsForSelectedDate);
              // Ищем запись с текущим email для данного времени
              const userEntry = getEntryByTimeAndEmail(time, date, myData, currentUserEmail);

              // проверка на "все время в красный"
              const className = allTimeDisabled
                ? 'box-red' // класс для красного цвета (добавьте его в CSS)
                : isInInterval
                  ? 'box'
                  : 'selectBox';

              return (
                <div
                  key={index}
                  onClick={() => {
                    if (userEntry) {
                      setEntryToDelete(userEntry);
                      setShowConfirmModal(true);
                    }
                  }}
                  // className={isInInterval ? 'box' : 'selectBox'}
                  className={className}
                >
                  {time}
                  {userEntry && (
                    <>
                      <span>
                        <div className="surName">{userEntry.surname}</div>
                      </span>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          {/* Пагинация по тайм-слотам */}
          <div className="pagination">
            <button onClick={goPrevPage} disabled={page === 0}>
              Назад
            </button>
            <span>
              {page + 1} / {totalPages}
            </span>
            <button onClick={goNextPage} disabled={page === totalPages - 1}>
              Вперед
            </button>
          </div>
          <div className="box_raspisanie">
            <button onClick={openRaspisanie}>Расписание</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserCalendar;
