import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Feed } from './components/Feed';
import { Profile } from './components/Profile';
import { Login } from './components/auth/Login';
import { Register } from './components/auth/Register';
import { AppProvider, useApp } from './context/AppContext';

import { CreatePostPage } from './components/CreatePostPage';
import { Chat } from './components/Chat';
import { Settings } from './components/Settings';
import { EditProfile } from './components/EditProfile';

import { About } from './components/About';
import { SafeExperience } from './components/SafeExperience';

// Protected Route Wrapper
const RequireAuth = ({ children }: { children: React.ReactElement }) => {
  const { state, dispatch } = useApp();
  const location = useLocation();

  const isBanned = state.user?.isBanned && state.user.banUntil && new Date(state.user.banUntil) > new Date();
  const isPermanentlyBanned = state.user?.isPermanentlyBanned;

  React.useEffect(() => {
    if (isBanned || isPermanentlyBanned) {
      localStorage.removeItem('socialconnect_user_v2');
      dispatch({ type: 'LOGOUT' });
    }
  }, [isBanned, isPermanentlyBanned, dispatch]);

  if (!state.isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (isBanned || isPermanentlyBanned) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Public Route Wrapper (redirects to home if already logged in)
const PublicOnly = ({ children }: { children: React.ReactElement }) => {
  const { state } = useApp();
  if (state.isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={
        <PublicOnly>
          <Login />
        </PublicOnly>
      } />
      <Route path="/register" element={
        <PublicOnly>
          <Register />
        </PublicOnly>
      } />
      
      <Route path="/" element={
        <RequireAuth>
          <Layout />
        </RequireAuth>
      }>
        <Route index element={<Feed />} />
        <Route path="create-post" element={<CreatePostPage />} />
        <Route path="profile" element={<Profile />} />
        <Route path="edit-profile" element={<EditProfile />} />
        <Route path="chat" element={<Chat />} />
        <Route path="settings" element={<Settings />} />
        <Route path="about" element={<About />} />
        <Route path="safe-experience" element={<SafeExperience />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
};

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
