import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.scss';

const Footer: React.FC = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-section">
            <h4>关于心灵港湾</h4>
            <p>基于人工智能技术的心理健康服务平台，为你提供24/7的专业心理支持。</p>
            <div className="social-links">
              <a href="https://weixin.qq.com" className="social-link" target="_blank" rel="noopener noreferrer">
                <i className="fab fa-weixin"></i>
              </a>
              <a href="https://weibo.com" className="social-link" target="_blank" rel="noopener noreferrer">
                <i className="fab fa-weibo"></i>
              </a>
              <a href="https://github.com" className="social-link" target="_blank" rel="noopener noreferrer">
                <i className="fab fa-github"></i>
              </a>
            </div>
          </div>

          <div className="footer-section">
            <h4>快速链接</h4>
            <ul className="footer-links">
              <li><Link to="/emotion-diary">情绪日记</Link></li>
              <li><Link to="/ai-counseling">AI咨询</Link></li>
              <li><Link to="/mental-assessment">心理评估</Link></li>
              <li><Link to="/dashboard">个人中心</Link></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>资源</h4>
            <ul className="footer-links">
              <li><Link to="/help-center">帮助中心</Link></li>
              <li><Link to="/privacy-policy">隐私政策</Link></li>
              <li><Link to="/terms-of-service">使用条款</Link></li>
              <li><Link to="/contact">联系我们</Link></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>联系方式</h4>
            <div className="contact-info">
              <p><i className="fas fa-phone"></i> 400-123-4567</p>
              <p><i className="fas fa-envelope"></i> support@mindhaven.com</p>
              <p><i className="fas fa-map-marker-alt"></i> 沈阳市浑南区南屏中路六号沈阳理工大学</p>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; 2026 心灵港湾. All rights reserved. | 辽ICP备12345678号</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;