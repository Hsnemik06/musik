import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProfileIcon: React.FC = () => {
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="profile" onClick={() => navigate('/profile')}>
  <img src="/path/to/profile-icon.png" alt="Profile" />
  <p>{isLoggedIn ? 'Selamat datang!' : 'Belum login'}</p>
</div>
  );
};

export default ProfileIcon;
