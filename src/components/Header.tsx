import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { clearAuthState, getCurrentUserNickname } from '../utils/auth';
import './Header.scss';

const Header: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const nickname = getCurrentUserNickname();

  const navItems = [
    { path: '/', label: '首页', icon: 'fas fa-home' },
    { path: '/emotion-diary', label: '情绪日记', icon: 'fas fa-book-open' },
    { path: '/ai-counseling', label: 'AI咨询', icon: 'fas fa-robot' },
    { path: '/mental-assessment', label: '心理评估', icon: 'fas fa-chart-line' },
    { path: '/dashboard', label: '个人中心', icon: 'fas fa-user' }
  ];

  const handleLogout = () => {
    clearAuthState();
    navigate('/login');
  };

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <Link to="/" className="logo">
            <div className="logo-icon">🧠</div>
            <span className="logo-text">心灵港湾</span>
          </Link>

          <nav className="nav">
            <ul className="nav-list">
              {navItems.map(item => (
                <li key={item.path} className="nav-item">
                  <Link
                    to={item.path}
                    className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
                  >
                    <i className={item.icon} />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="header-actions">
            <span className="user-name">{nickname || '用户'}</span>
            <button className="logout-btn" onClick={handleLogout}>
              退出
            </button>
            <div className="user-avatar">
              <img 
                src={`https://api.dicebear.com/7.x/miniavs/svg?seed=${encodeURIComponent(nickname || 'user')}`} 
                alt="用户头像" 
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = 'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=fallback';
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;