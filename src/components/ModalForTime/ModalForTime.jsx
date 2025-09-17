import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc, getDocs } from 'firebase/firestore';

import { db } from '../firebase'; // убедитесь, что путь правильный
// import { CalendarContext } from '../CalendarContext/CalendarContext';
import { AuthContext } from '../AuthContext/AuthContext';
import '../ModalForTime/ModalForTime.css';

const ModalForTime = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const nav = useNavigate();

  // const { myData, setMyData } = useContext(CalendarContext);
  const [surname, setSurname] = useState('');
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('18:00');
  const [date, setDate] = useState('');
  const { user } = useContext(AuthContext);

  const today = new Date();
  const minDate = today.toISOString().split('T')[0];
  // const saveUsername = localStorage.getItem('username');

  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    async function fetchData() {
      const querySnapshot = await getDocs(collection(db, 'appointments'));
      const data = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setAppointments(data);
      console.log({ user });
    }
    fetchData();
  }, []);
  console.log({ appointments });

  const myData = appointments;

  // !!!вспомогательные функции!!!
  const toMinutes = (timeStr) => {
    if (!timeStr || typeof timeStr !== 'string') {
      return 0; // или выбросить ошибку, или вернуть null
    }
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
  };

  const minutesToTime = (minutes) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  };

  // !!!вспомогательные функции!!!

  // Проверка, можно ли добавить интервал, прилегая к существующим
  const canAddInterval = (startMin, endMin, existingIntervals) => {
    const DAY_START = toMinutes('08:00');
    const DAY_END = toMinutes('20:00');

    if (existingIntervals.length === 0) {
      // Если записей нет, можно записаться в любой интервал с 08:00 до 20:00
      return startMin >= DAY_START && endMin <= DAY_END && endMin > startMin;
    }

    // Проверяем, что новый интервал не пересекается с существующими
    for (const interval of existingIntervals) {
      const intervalStart = toMinutes(interval.startTime);
      const intervalEnd = toMinutes(interval.endTime);

      // Если есть пересечение — нельзя
      if (!(endMin <= intervalStart || startMin >= intervalEnd)) {
        return false;
      }
    }

    // Теперь проверяем прилегание к существующим интервалам
    // Новый интервал должен начинаться сразу после какого-то существующего интервала
    // или заканчиваться сразу перед каким-то существующим интервалом
    for (const interval of existingIntervals) {
      const intervalStart = toMinutes(interval.startTime);
      const intervalEnd = toMinutes(interval.endTime);

      if (endMin === intervalStart || startMin === intervalEnd) {
        return true;
      }
    }

    // Также можно записаться в начало дня, если новый интервал заканчивается в 08:00
    if (endMin === DAY_START) return true;
    // Или в конец дня, если новый интервал начинается в 20:00
    if (startMin === DAY_END) return true;

    return false;
  };

  const getFreeIntervals = (existingIntervals) => {
    const DAY_START = toMinutes('08:00');
    const DAY_END = toMinutes('20:00');

    // Сортируем существующие интервалы по времени начала
    const sorted = existingIntervals
      .map(({ startTime, endTime }) => ({
        start: toMinutes(startTime),
        end: toMinutes(endTime),
      }))
      .sort((a, b) => a.start - b.start);

    const freeIntervals = [];
    let currentStart = DAY_START;

    for (const interval of sorted) {
      if (interval.start > currentStart) {
        // Есть свободный интервал между currentStart и interval.start
        freeIntervals.push({
          start: currentStart,
          end: interval.start,
        });
      }
      // Сдвигаем currentStart дальше, если нужно
      if (interval.end > currentStart) {
        currentStart = interval.end;
      }
    }

    // Проверяем интервал после последней записи до конца дня
    if (currentStart < DAY_END) {
      freeIntervals.push({
        start: currentStart,
        end: DAY_END,
      });
    }

    return freeIntervals;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return; // предотвращаем повторную отправку

    setIsSubmitting(true);

    const existingIntervals = Object.values(myData || {}).filter((entry) => entry.date === date);
    const startMin = toMinutes(startTime);
    const endMin = toMinutes(endTime);

    if (endTime <= startTime) {
      alert('Время окончания должно быть позже времени начала.');
      setIsSubmitting(false);
      return;
    }

    if (!canAddInterval(startMin, endMin, existingIntervals)) {
      const freeIntervals = getFreeIntervals(existingIntervals);
      const freeIntervalsStr = freeIntervals
        .map(({ start, end }, index, arr) => {
          if (index === 0) {
            return `... - ${minutesToTime(end)} \n и`;
          } else if (index === arr.length - 1) {
            return `${minutesToTime(start)} - ...`;
          } else {
            return `${minutesToTime(start)} - ${minutesToTime(end)}`;
          }
        })
        .join('\n');

      alert(`Записаться возможно в доступные интервалы:\n${freeIntervalsStr || 'Свободных интервалов нет'}`);
      return;
    }
    // Общие счетчики

    let totalHourSessions = 0;
    let totalHalfHourSessions = 0;

    // Вычисляем разницы один раз
    const differences = existingIntervals.map((item) => {
      const startMinutes = toMinutes(item.startTime);
      const endMinutes = toMinutes(item.endTime);
      return endMinutes - startMinutes;
    });
    differences.forEach((duration) => {
      if (duration % 90 === 0) {
        totalHalfHourSessions += duration / 90;
      } else if (duration % 60 === 0) {
        totalHourSessions += duration / 60;
      }
    });

    let allTotal = totalHourSessions + totalHalfHourSessions;

    if (allTotal >= 4) {
      alert('Доступное время в этот день закончилось, попробуйте выбрать другой день.');
      setIsSubmitting(false);
      return;
    }
    const newStartMin = toMinutes(startTime);
    const newEndMin = toMinutes(endTime);

    const newDuration = newEndMin - newStartMin;

    if (newDuration > 180) {
      alert('Длительность занятия не должна превышать допустимое(180м).');
      return;
    }
    console.log('StartTime:', startTime, 'EndTime:', endTime);
    // console.log('StartMin:', canAddInterval, 'EndMin:', endMin);

    const newEntry = {
      id: Date.now(),
      surname,
      startTime,
      endTime,
      date,
      email: user.email || null,
      freeIntervalTime: true,
    };

    try {
      // Запись в Firestore, коллекция "appointments"
      await addDoc(collection(db, 'appointments'), newEntry);

      // После успешной записи обновляем локальный контекст:
      const updateData = { ...(myData || {}) };
      const newId = Date.now();
      updateData[newId] = { id: newId, ...newEntry };
      setAppointments(updateData);

      alert(`Фамилия: ${surname}\nДата: ${date}\nИнтервал: ${startTime} - ${endTime}`);

      // Очистка формы
      setSurname('');
      setStartTime('08:00');
      setEndTime('18:00');
      setDate('');

      nav('/userCalendar');
    } catch (error) {
      console.error('Ошибка при сохранении в Firestore:', error);
      alert('Не удалось сохранить данные. Попробуйте позже.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal">
      <div className="modal-content">
        <h2>Запланировать занятие</h2>
        <form onSubmit={handleSubmit}>
          {/* Поле для фамилии */}
          <div className="form-group">
            <label htmlFor="surname">Фамилия:</label>
            <input type="text" id="surname" value={surname} onChange={(e) => setSurname(e.target.value)} required />
          </div>

          {/* Поле для выбора даты */}
          <div className="form-group">
            <label htmlFor="date">Дата:</label>
            <input
              type="date"
              id="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              min={minDate}
              required
            />
          </div>

          {/* Время начала */}
          <div className="form-group">
            <label htmlFor="start-time">Начало интервала:</label>
            <input
              type="time"
              id="start-time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              step="1800"
              min="08:00"
              max="18:00"
              required
            />
          </div>

          {/* Время конца */}
          <div className="form-group">
            <label htmlFor="end-time">Конец интервала:</label>
            <input
              type="time"
              id="end-time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              step="1800"
              min="09:00"
              max="20:00"
              required
            />
          </div>

          {/* Кнопка отправки */}
          <div className="wrap__button">
            <button type="submit">Записать</button>
            <button className="back" onClick={() => window.history.back()}>
              Назад
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ModalForTime;
