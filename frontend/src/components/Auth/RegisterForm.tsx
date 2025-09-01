import React, { useState } from 'react';
import { Register } from '../../../wailsjs/go/backend/App';
import '../../style/AuthForm.css';

interface Props {
  switchToLogin: () => void;
}

const RegisterForm: React.FC<Props> = ({ switchToLogin }) => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [showPopup, setShowPopup] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await Register(username, email, password);
      setShowPopup(true); // Tampilkan popup
    } catch (err: any) {
      setMsg(err.message || 'Gagal daftar');
    }
  };

  const closePopup = () => {
    setShowPopup(false);
    switchToLogin(); // Pindah ke form login setelah tutup popup
  };

  return (
    <div className="auth-form">
      <h2>Daftar</h2>
      {msg && <p className="auth-message">{msg}</p>}
      <form onSubmit={handleRegister}>
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit">Daftar</button>
      </form>
      <p>
        Sudah punya akun?{' '}
        <span className="auth-switch" onClick={switchToLogin}>
          Login
        </span>
      </p>

      {showPopup && (
        <div className="popup-overlay">
          <div className="popup-content">
            <h3>Registrasi Berhasil!</h3>
            <p>Silakan login menggunakan akun baru Anda.</p>
            <button onClick={closePopup}>OK</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default RegisterForm;
