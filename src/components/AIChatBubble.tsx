import React, { useState, useEffect } from 'react';
import { ChatMessage } from '../types';
import { getCurrentUserNickname } from '../utils/auth';
import './AIChatBubble.scss';

interface AIChatBubbleProps {
  message: ChatMessage;
  onType?: () => void; // 添加打字时的回调
}

const AIChatBubble: React.FC<AIChatBubbleProps> = ({ message, onType }) => {
  const nickname = getCurrentUserNickname();
  const [displayedContent, setDisplayedContent] = useState(message.content || '');

  useEffect(() => {
    // 只有非历史消息的 AI 回复才触发打字机效果
    if (message.type === 'ai' && !message.isHistory) {
      setDisplayedContent('');
      let currentIndex = 0;
      const intervalId = setInterval(() => {
        if (currentIndex < (message.content || '').length) {
          setDisplayedContent((message.content || '').slice(0, currentIndex + 1));
          currentIndex++;
          onType?.(); // 每次打字都触发回调，通知父组件滚动
        } else {
          clearInterval(intervalId);
        }
      }, 30);

      return () => clearInterval(intervalId);
    } else {
      setDisplayedContent(message.content || '');
    }
  }, [message.id, message.content, message.type, message.isHistory, onType]);

  const formatTime = (timestamp: Date) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  };

  return (
    <div className={`chat-bubble chat-${message.type}`}>
      <div className="bubble-content">
        <div className="message-avatar">
          {message.type === 'user' ? (
            <div className="avatar">
              <img 
                src={`https://api.dicebear.com/7.x/miniavs/svg?seed=${encodeURIComponent(nickname || 'user')}`} 
                alt="用户头像" 
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = 'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=fallback';
                }}
              />
            </div>
          ) : (
            <div className="avatar-icon">
              <i className="fas fa-robot"></i>
            </div>
          )}
        </div>

        <div className="message-content">
          <div className="message-text">{displayedContent || message.content || ''}</div>
          <div className="message-time">{formatTime(message.timestamp)}</div>
        </div>
      </div>
    </div>
  );
};

export default AIChatBubble;
