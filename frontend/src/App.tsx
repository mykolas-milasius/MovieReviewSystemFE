import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import MoviesPage from './pages/MoviesPage';
import MovieDetailsPage from './pages/MovieDetailsPage';
import ActorsPage from './pages/ActorsPage';
import './styles/global.css';
import GenresPage from './pages/GenresPage';
import ReviewsPage from './pages/ReviewsPage';

const HomePage = () => <div className="fade-in"><h1>Sveiki atvykę į MovieDB</h1></div>;
// const ActorsPage = () => <div className="fade-in"><h1>Aktoriai</h1></div>; // ← Ištrink šitą
//const GenresPage = () => <div className="fade-in"><h1>Žanrai</h1></div>;
//const ReviewsPage = () => <div className="fade-in"><h1>Atsiliepimai</h1></div>;

function App() {
  return (
    <MantineProvider
      withGlobalStyles
      withNormalizeCSS
      theme={{
        colorScheme: 'light',
        primaryColor: 'blue',
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif',
        headings: {
          fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif',
          fontWeight: 700,
        },
      }}
    >
      <Notifications position="top-right" />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route path="/" element={<Layout><HomePage /></Layout>} />
            <Route
              path="/movies"
              element={
                <ProtectedRoute>
                  <Layout><MoviesPage /></Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/movies/:id"
              element={
                <ProtectedRoute>
                  <Layout><MovieDetailsPage /></Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/actors"
              element={
                <ProtectedRoute>
                  <Layout><ActorsPage /></Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/genres"
              element={
                <ProtectedRoute>
                  <Layout><GenresPage /></Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/reviews"
              element={
                <ProtectedRoute>
                  <Layout><ReviewsPage /></Layout>
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </MantineProvider>
  );
}

export default App;