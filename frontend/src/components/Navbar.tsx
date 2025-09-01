// src/components/Navbar.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../style/navbar.css';

interface NavbarProps {
  onToggleSidebar: () => void;
  onSearch: (query: string) => void;
  isLoggedIn: boolean;
  onLogout: () => void;
}

const Navbar: React.FC<NavbarProps> = ({
  onToggleSidebar,
  onSearch,
  isLoggedIn,
  onLogout
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      onSearch(searchTerm);
    }, 300);
    return () => clearTimeout(delayDebounce);
  }, [searchTerm, onSearch]);

  const handleProfileClick = () => {
    setShowDropdown(!showDropdown);
  };

const handleGoToProfile = () => {
  console.log('🔍 Tombol "My Profile" diklik'); // LOG DITAMBAHKAN DI SINI
  setShowDropdown(false);
  navigate('/profile');
};


  const handleLogout = () => {
    onLogout();
    setShowDropdown(false);
    navigate('/auth');
  };

  return (
    <div className="navbar">
      <div className="navbar-left">
        <div className="menu-icon" onClick={onToggleSidebar}>☰</div>
        <div className="logo" onClick={() => navigate('/')}>🎵 MyMusic</div>
      </div>

      <div className="search-bar">
        <input
          type="text"
          placeholder="Search..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="profile-container">
        <div className="profile-icon" onClick={handleProfileClick}>👤</div>
        {showDropdown && (
          <div className="profile-dropdown">
            {!isLoggedIn ? (
              <>
                <div className="dropdown-item" onClick={() => navigate('/auth')}>Login</div>
              </>
            ) : (
              <>
                <div className="dropdown-item" onClick={handleGoToProfile}>My Profile</div>
                <div className="dropdown-item" onClick={handleLogout}>Logout</div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Navbar;
