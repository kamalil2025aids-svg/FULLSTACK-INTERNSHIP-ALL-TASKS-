import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom';
import Attendance from './pages/Attendance.jsx';
import AdminLogin from './AdminLogin.jsx';
import Login from './Login.jsx';
import CallApi from './CallApi.jsx';
import ProtectedRoute from './srccomponents/ProtectedRoute.jsx';



function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<Navigate to="/login" />} />

        <Route path="/login" element={<Login />} />

        <Route
          path="/DashboardLayout"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        />

        <Route
          path="/attendance"
          element={
            <ProtectedRoute>
              <Attendance />
            </ProtectedRoute>
          }
        />


        <Route
          path="/CallApi"
          element={
            <ProtectedRoute>
              <CallApi />
            </ProtectedRoute>
          }
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;