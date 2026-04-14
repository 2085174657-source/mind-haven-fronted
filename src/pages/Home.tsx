import React from 'react';
import { Link } from 'react-router-dom';
import './Home.scss';

const Home: React.FC = () => {
  const features = [
    {
      icon: 'fas fa-book-open',
      iconClass: 'diary',
      title: '情绪日记',
      description: '记录每日心情变化，追踪情绪模式，了解自己的情绪周期'
    },
    {
      icon: 'fas fa-robot',
      iconClass: 'ai',
      title: 'AI心理咨询',
      description: '7x24小时AI陪伴，专业心理支持，随时随地倾诉心声'
    },
    {
      icon: 'fas fa-chart-line',
      iconClass: 'analytics',
      title: '心理健康分析',
      description: '智能分析情绪数据，生成个性化报告和改善建议'
    },
    {
      icon: 'fas fa-heart',
      iconClass: 'wellness',
      title: '自我调节',
      description: '提供冥想、呼吸训练等工具，帮助情绪调节'
    }
  ];

  const stats = [
    { number: '95%', label: '用户满意度' },
    { number: '50K+', label: '活跃用户' },
    { number: '24/7', label: '在线支持' },
    { number: '100%', label: '隐私保护' }
  ];

  return (
    <div className="home-page">
      {/* 英雄区域 */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-content">
            <h1 className="hero-title">
              <span className="gradient-text">心灵港湾</span>
              <br />
              <span className="subtitle">你的AI心理健康伙伴</span>
            </h1>
            <p className="hero-description">
              基于人工智能技术的心理健康服务平台，为你提供24/7的专业心理支持。
              让科技温暖心灵，让专业触手可及。
            </p>
            <div className="hero-actions">
              <Link to="/emotion-diary" className="btn btn-primary btn-large">
                <span className="btn-text">开始记录情绪</span>
                <span className="btn-icon">→</span>
              </Link>
              <Link to="/ai-counseling" className="btn btn-secondary btn-large">
                <span className="btn-text">AI心理咨询</span>
              </Link>
            </div>
          </div>
          <div className="hero-visual">
            <div className="floating-cards">
              <div className="card card-1">
                <div className="card-icon">😊</div>
                <div className="card-text">记录心情</div>
              </div>
              <div className="card card-2">
                <div className="card-icon">🤖</div>
                <div className="card-text">AI陪伴</div>
              </div>
              <div className="card card-3">
                <div className="card-icon">📊</div>
                <div className="card-text">分析报告</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 功能特性 */}
      <section className="features-section">
        <div className="container">
          <h2 className="section-title">核心功能</h2>
          <div className="features-grid">
            {features.map(feature => (
              <div key={feature.title} className="feature-card fade-in">
                <div className={`feature-icon ${feature.iconClass}`}>
                  <i className={feature.icon}></i>
                </div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 情绪统计 */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-card fade-in">
            {stats.map(stat => (
              <div key={stat.label} className="stat-item">
                <div className="stat-number">{stat.number}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;