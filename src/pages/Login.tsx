import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { isLoggedIn, loginUser } from '../utils/auth';
import './Auth.scss';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  if (isLoggedIn()) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const user = username.trim();

    if (!user || !password) {
      setIsError(true);
      setMessage('用户名和密码不能为空。');
      return;
    }

    if (password.length < 6) {
      setIsError(true);
      setMessage('密码长度不能少于 6 位。');
      return;
    }

    const result = await loginUser(user, password, rememberMe);
    if (!result.ok) {
      setIsError(true);
      setMessage(result.message);
      return;
    }

    setIsError(false);
    setMessage('登录成功！');
    setTimeout(() => navigate('/'), 1000);
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-logo">🧘‍♂️</div>
        <h1>欢迎来到心灵港湾</h1>
        <p className="auth-subtitle">登录后即可进入你的心理健康主页</p>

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
              placeholder="请输入密码"
              autoComplete="current-password"
            />
          </div>

          <label className="remember-row" htmlFor="rememberMe">
            <input
              id="rememberMe"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span>记住登录</span>
          </label>

          {message && (
            <p className={`auth-message ${isError ? 'error' : 'success'}`}>{message}</p>
          )}

          <button className="btn btn-auth" type="submit">登录</button>
        </form>

        <p className="auth-switch">
          还没有账号？<Link to="/register">立即注册</Link>
        </p>
      </section>
    </main>
  );
};

export default Login;
