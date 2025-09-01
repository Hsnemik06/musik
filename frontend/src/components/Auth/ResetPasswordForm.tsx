// ResetPasswordForm.tsx
import React, { useState } from 'react';
import { ResetPassword } from '../../../wailsjs/go/backend/App';
import '../../style/AuthForm.css';

type Props = {
  switchToLogin: () => void;
};

const ResetPasswordForm: React.FC<Props> = ({ switchToLogin }) => {
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');

    if (newPassword !== confirmPassword) {
      setMsg('Password tidak cocok');
      return;
    }

    if (newPassword.length < 6) {
      setMsg('Password minimal 6 karakter');
      return;
    }

    setLoading(true);
    try {
      await ResetPassword(email, '', newPassword); // token dikosongkan
      setMsg('Password berhasil direset. Silakan login.');
    } catch (err: any) {
      setMsg(err.message || 'Gagal reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-form">
      <h2>Reset Password</h2>
      <form onSubmit={handleReset}>
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="Email"
          required
        />
        <input
          type="password"
          value={newPassword}
          onChange={e => setNewPassword(e.target.value)}
          placeholder="Password baru"
          required
        />
        <input
          type="password"
          value={confirmPassword}
          onChange={e => setConfirmPassword(e.target.value)}
          placeholder="Konfirmasi password"
          required
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Memproses...' : 'Reset Password'}
        </button>
      </form>
      {msg && <p className="auth-message">{msg}</p>}
      <p>
        <span className="auth-switch" onClick={switchToLogin}>
          Kembali ke Login
        </span>
      </p>
    </div>
  );
};

export default ResetPasswordForm;
