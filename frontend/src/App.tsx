import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Interview from './pages/Interview';
import InterviewSession from './pages/InterviewSession';
import CodingChallenges from './pages/CodingChallenges';
import Analytics from './pages/Analytics';
import Profile from './pages/Profile';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/dashboard"
          element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>}
        />
        <Route
          path="/interview"
          element={<ProtectedRoute><Layout><Interview /></Layout></ProtectedRoute>}
        />
        <Route
          path="/interview/:id"
          element={<ProtectedRoute><Layout><InterviewSession /></Layout></ProtectedRoute>}
        />
        <Route
          path="/coding"
          element={<ProtectedRoute><Layout><CodingChallenges /></Layout></ProtectedRoute>}
        />
        <Route
          path="/analytics"
          element={<ProtectedRoute><Layout><Analytics /></Layout></ProtectedRoute>}
        />
        <Route
          path="/profile"
          element={<ProtectedRoute><Layout><Profile /></Layout></ProtectedRoute>}
        />
      </Routes>
    </BrowserRouter>
  );
}
