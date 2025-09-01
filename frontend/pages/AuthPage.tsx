import React, { useState } from 'react';
import RegisterForm from '../src/components/Auth/RegisterForm';
import LoginForm from '../src/components/Auth/LoginForm';
import ResetPasswordForm from '../src/components/Auth/ResetPasswordForm';

export default function AuthPage() {
  const [activeTab, setActiveTab] = useState<'login' | 'register' | 'reset'>('login');

  return (
    <div>
      {activeTab === 'login' && (
        <LoginForm
          switchToRegister={() => setActiveTab('register')}
          switchToForgot={() => setActiveTab('reset')}
        />
      )}
      {activeTab === 'register' && (
        <RegisterForm
          switchToLogin={() => setActiveTab('login')}
        />
      )}
      {activeTab === 'reset' && (
        <ResetPasswordForm
          switchToLogin={() => setActiveTab('login')}
        />
      )}
    </div>
  );
}
