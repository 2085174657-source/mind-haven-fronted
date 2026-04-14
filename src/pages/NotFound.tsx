import React from 'react';
import { Link } from 'react-router-dom';

const NotFound: React.FC = () => {
  return (
    <div className="container" style={{ padding: '72px 20px', textAlign: 'center' }}>
      <h1 style={{ fontSize: '2.2rem', marginBottom: 12 }}>页面未找到</h1>
      <p style={{ color: '#666', marginBottom: 24 }}>
        你访问的页面不存在，可能已被移动或链接错误。
      </p>
      <Link to="/" className="btn btn-primary">
        返回首页
      </Link>
    </div>
  );
};

export default NotFound;
