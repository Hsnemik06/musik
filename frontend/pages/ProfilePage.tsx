import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../src/context/AuthContext';
import '../src/style/profile.css'; // 👈 import css

const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/');
    }
  }, [user, navigate]);

  if (!user) return null;

  return (
    <div className="profile-page">
  <h1>Profil Saya</h1>
  <div className="profile-info">
    <p><strong>Email:</strong> {user.email}</p>
    <p><strong>Nama:</strong> {user.username || 'Belum diatur'}</p>
    <p><strong>User Code:</strong> {user.user_code}</p>
  </div>
</div>
  );
};

export default ProfilePage;
