import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { isLoggedIn, registerUser } from '../utils/auth';
import './Auth.scss';

const Register: React.FC = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  if (isLoggedIn()) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const user = username.trim();

    if (!user || !password || !confirmPassword) {
      setIsError(true);
      setMessage('用户名和密码相关字段不能为空。');
      return;
    }

    if (password.length < 6) {
      setIsError(true);
      setMessage('密码长度不能少于 6 位。');
      return;
    }

    if (password !== confirmPassword) {
      setIsError(true);
      setMessage('两次输入的密码不一致。');
      return;
    }

    const result = await registerUser(user, password);
    if (!result.ok) {
      setIsError(true);
      setMessage(result.message);
      return;
    }

    setIsError(false);
    setMessage('注册成功，正在前往登录页...');
    setTimeout(() => navigate('/login'), 450);
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-logo">✨</div>
        <h1>注册心灵港湾账号</h1>
        <p className="auth-subtitle">完成注册后即可登录并访问完整页面</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="input-group">
            <label htmlFor="username">用户名</label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="请输入用户名"
              autoComplete="username"
            />
          </div>

          <div className="input-group">
            <label htmlFor="password">密码</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="请输入至少 6 位密码"
              autoComplete="new-password"
            />
          </div>

          <div className="input-group">
            <label htmlFor="confirmPassword">确认密码</label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="请再次输入密码"
              autoComplete="new-password"
            />
          </div>

          {message && (
            <p className={`auth-message ${isError ? 'error' : 'success'}`}>{message}</p>
          )}

          <button className="btn btn-auth" type="submit">注册</button>
        </form>

        <p className="auth-switch">
          已有账号？<Link to="/login">返回登录</Link>
        </p>
      </section>
    </main>
  );
};

export default Register;
