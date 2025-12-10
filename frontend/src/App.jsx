import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Signup from './pages/Signup';
import QuizForm from './pages/QuizForm';
import ManageQuestions from './pages/ManageQuestions';
import Landing from './components/Landing';
import AdminDashboard from './pages/AdminDashboard';
import QuizList from './pages/QuizList';
import QuizPlayer from './pages/QuizPlayer';
import Leaderboard from './pages/Leaderboard';
import History from './pages/History';

const PrivateRoute = ({ children, role }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/" />;
  return children;
};

import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen font-sans text-gray-900 bg-transparent">
          <Toaster position="top-center" toastOptions={{
            style: {
              background: 'rgba(255, 255, 255, 0.9)',
              backdropFilter: 'blur(10px)',
              borderRadius: '16px',
              boxShadow: '0 4px 30px rgba(0, 0, 0, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              color: '#333',
              fontWeight: '500',
            }
          }} />
          <Navbar />
          <main className="container px-4 py-8 mx-auto">
            <Routes>
              <Route path="/" element={<Navigate to="/quizzes" />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />

              {/* User Routes */}
              <Route path="/quizzes" element={<PrivateRoute><QuizList /></PrivateRoute>} />
              <Route path="/quiz/:id" element={<PrivateRoute><QuizPlayer /></PrivateRoute>} />
              <Route path="/history" element={<PrivateRoute><History /></PrivateRoute>} />

              {/* Admin Routes */}
              <Route path="/admin/dashboard" element={<PrivateRoute role="Admin"><AdminDashboard /></PrivateRoute>} />
              <Route path="/admin/quiz/new" element={<PrivateRoute role="Admin"><QuizForm /></PrivateRoute>} />
              <Route path="/admin/quiz/edit/:id" element={<PrivateRoute role="Admin"><QuizForm /></PrivateRoute>} />
              <Route path="/admin/quiz/:id/questions" element={<PrivateRoute role="Admin"><ManageQuestions /></PrivateRoute>} />
              {/* We will add more admin routes later */}

              {/* Public Routes */}
              <Route path="/leaderboard" element={<Leaderboard />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
