import React from 'react';

interface SimpleContentPageProps {
  title: string;
  description: string;
}

const SimpleContentPage: React.FC<SimpleContentPageProps> = ({ title, description }) => {
  return (
    <div className="container" style={{ padding: '64px 20px' }}>
      <div style={{ maxWidth: 860, margin: '0 auto', textAlign: 'center' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: 16 }}>{title}</h1>
        <p style={{ lineHeight: 1.8, color: '#666' }}>{description}</p>
      </div>
    </div>
  );
};

export default SimpleContentPage;
