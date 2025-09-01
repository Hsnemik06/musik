// App.tsx
import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Carousel from './components/Carousel';
import SongChart from './components/SongChart';
import BottomPlayer from './components/BottomPlayer';
import Collection from '../pages/Collection';
import { SongProvider } from './context/SongContext';
import FavoritePage from '../pages/FavoritePage';
import PlaylistPage from '../pages/PlaylistPage';
import AuthPage from '../pages/AuthPage';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProfilePage from '../pages/ProfilePage';

const SearchResults: React.FC<{ query: string }> = ({ query }) => {
  return (
    <div>
      <h3>Hasil pencarian untuk: "{query}"</h3>
    </div>
  );
};

const AppContent: React.FC = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const location = useLocation();
  const { isLoggedIn, setIsLoggedIn } = useAuth();

  const path = location.pathname;
  const activeMenu =
    path === '/koleksi' ? 'koleksi' :
    path === '/upgrade' ? 'upgrade' :
    'home';

  const handleSearch = (query: string) => {
    setSearchTerm(query);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
  };

  return (
    <>
      <Navbar
        onToggleSidebar={() => setIsCollapsed(!isCollapsed)}
        onSearch={handleSearch}
        isLoggedIn={isLoggedIn}
        onLogout={handleLogout}
      />
      <Sidebar collapsed={isCollapsed} activeMenu={activeMenu} />
      <div style={{
        marginLeft: isCollapsed ? '60px' : '200px',
        marginTop: '60px',
        padding: '20px',
        transition: 'margin-left 0.3s',
      }}>
      <Routes>
          <Route path="/" element={searchTerm ? <SearchResults query={searchTerm} /> : ( <>
            <Carousel />
            <SongChart /></> )} />
            <Route path="/koleksi" element={<Collection />} />
            <Route path="/favorite" element={<FavoritePage />} />
            <Route path="/playlist/:id" element={<PlaylistPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/profile" element={<ProfilePage />} /> {/* ← Pastikan ini ada di sini */}
        </Routes>
      </div>
      <BottomPlayer />
    </>
  );
};

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SongProvider>
          <AppContent />
        </SongProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;