import React from 'react';
import { EmotionRecord } from '../types';
import './EmotionCard.scss';

interface EmotionCardProps {
  record: EmotionRecord;
  onEdit: (record: EmotionRecord) => void;
  onDelete: (record: EmotionRecord) => void;
}

const EmotionCard: React.FC<EmotionCardProps> = ({ record, onEdit, onDelete }) => {
  const getEmotionIcon = (emotion: string) => {
    const emotionMap: Record<string, string> = {
      happy: '😊',
      sad: '😢',
      angry: '😠',
      anxious: '😰',
      calm: '😌',
      tired: '😴',
      excited: '🤗',
      neutral: '😐'
    };
    return emotionMap[emotion] || '😐';
  };

  const getEmotionLabel = (emotion: string) => {
    const labelMap: Record<string, string> = {
      happy: '开心',
      sad: '悲伤',
      angry: '愤怒',
      anxious: '焦虑',
      calm: '平静',
      tired: '疲惫',
      excited: '兴奋',
      neutral: '中性'
    };
    return labelMap[emotion] || '中性';
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today.getTime() - 86400000);

    if (date.toDateString() === today.toDateString()) {
      return '今天';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return '昨天';
    } else {
      return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className={`emotion-card emotion-${record.emotion}`}>
      <div className="card-header">
        <div className="emotion-info">
          <span className="emotion-icon">{getEmotionIcon(record.emotion)}</span>
          <div className="emotion-details">
            <div className="emotion-type">{getEmotionLabel(record.emotion)}</div>
            <div className="emotion-intensity">
              强度: {record.intensity}/10
              <div className="intensity-bar">
                <div
                  className="intensity-fill"
                  style={{ width: `${record.intensity * 10}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
        <div className="card-actions">
          <button className="action-btn" onClick={() => onEdit(record)}>
            <i className="fas fa-edit"></i>
          </button>
          <button className="action-btn" onClick={() => onDelete(record)}>
            <i className="fas fa-trash"></i>
          </button>
        </div>
      </div>

      <div className="card-content">
        <p className="diary-text">{record.content}</p>
        {record.tags.length > 0 && (
          <div className="diary-tags">
            {record.tags.map(tag => (
              <span key={tag} className="tag">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="card-footer">
        <div className="record-time">
          <i className="fas fa-clock"></i>
          {formatDate(record.timestamp)}
        </div>
        <div className="record-date">
          {formatTime(record.timestamp)}
        </div>
      </div>
    </div>
  );
};

export default EmotionCard;