//LoginForm.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Login } from '../../../wailsjs/go/backend/App';
import { useAuth } from '../../context/AuthContext';
import '../../style/AuthForm.css';

type Props = {
  switchToRegister: () => void;
  switchToForgot: () => void;
};

const LoginForm: React.FC<Props> = ({ switchToRegister, switchToForgot }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const navigate = useNavigate(); 
  const { login } = useAuth(); 

const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();
  try {
    const user = await Login(email, password); 

    console.log("Data user dari backend:", user); 

    if (user && user.email && user.username) {
      login({
        email: user.email,
        username: user.username,
        user_code: user.user_code 
      });
      setMsg("Login berhasil!");
      navigate('/');
    } else {
      setMsg("Email atau password salah");
    }
  } catch (err: any) {
    setMsg(err.message || "Gagal login");
  }
};

  return (
    <div className="auth-form">
      <h2>Login</h2>
      <form onSubmit={handleLogin}>
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="Email"
          required
        />
        <input
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="Password"
          required
        />
        <button type="submit">Login</button>
      </form>

      {msg && <p className="auth-message">{msg}</p>}

      <p>
        Belum punya akun?{' '}
        <span className="auth-switch" onClick={switchToRegister}>
          Daftar
        </span>
      </p>
      <p>
        <span className="auth-switch" onClick={switchToForgot}>
          Lupa Password?
        </span>
      </p>
    </div>
  );
};

export default LoginForm;
