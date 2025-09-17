import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useContext } from 'react';

import { CalendarProvider } from '../CalendarContext/CalendarContext';
import { AuthContext } from '../AuthContext/AuthContext';
import Calendar from '../Calendar/Calendar';
import ModalForTime from '../ModalForTime/ModalForTime';
import RegForm from '../RegForm/RegForm';
import AuthForm from '../AuthForm/AuthForm';
import UserCalendar from '../UserCalendar/UserCalendar';
import UserSchedule from '../UserSchedule/UserSchedule';

import '../App/App.css';

const App = () => {
  const { isAuthenticated } = useContext(AuthContext);

  return (
    <CalendarProvider>
      <Router>
        <Routes>
          <Route path="/" element={<UserCalendar />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/userCalendar" element={<UserCalendar />} />
          <Route path="/modal" element={isAuthenticated ? <ModalForTime /> : <Navigate to="/reg" replace />} />
          <Route path="/reg" element={<RegForm />} />
          <Route path="/login" element={<AuthForm />} />
          <Route path="/raspisenie" element={<UserSchedule />} />
        </Routes>
      </Router>
    </CalendarProvider>
  );
};

export default App;
