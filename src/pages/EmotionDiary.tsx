import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEmotionDiary } from '../hooks/useEmotionDiary';
import { apiRequest } from '../utils/api';
import EmotionCard from '../components/EmotionCard';
import './EmotionDiary.scss';

// 语音识别类型定义
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: any;
}

const EmotionDiary: React.FC = () => {
  const navigate = useNavigate();
  const {
    emotions,
    selectedEmotion,
    intensity,
    diaryContent,
    selectedTags,
    newTag,
    todayRecords,
    filterEmotion,
    filterDate,
    canSave,
    filteredHistory,
    selectEmotion,
    addTag,
    removeTag,
    saveDiary,
    editRecord,
    deleteRecord,
    setNewTag,
    setFilterEmotion,
    setFilterDate,
    setIntensity,
    setDiaryContent
  } = useEmotionDiary();

  const [showSuccess, setShowSuccess] = useState(false);
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [savedEmotion, setSavedEmotion] = useState<string | null>(null);
  const [savedDiaryContent, setSavedDiaryContent] = useState<string>('');
  const [showAchievement, setShowAchievement] = useState<{ name: string; icon: string } | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recognition, setRecognition] = useState<any | null>(null);

  // 初始化语音识别
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognitionInstance = new SpeechRecognition();
      recognitionInstance.continuous = false;
      recognitionInstance.interimResults = true;
      recognitionInstance.lang = 'zh-CN';

      recognitionInstance.onresult = (event: SpeechRecognitionEvent) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          transcript += result[0].transcript;
          if (result.isFinal) {
            setDiaryContent(diaryContent + transcript);
          }
        }
      };

      recognitionInstance.onstart = () => {
        setIsRecording(true);
      };

      recognitionInstance.onend = () => {
        setIsRecording(false);
      };

      recognitionInstance.onerror = (event: any) => {
        console.error('语音识别错误:', event);
        setIsRecording(false);
      };

      setRecognition(recognitionInstance);

      return () => {
        recognitionInstance.abort();
      };
    }
  }, [setDiaryContent, diaryContent]);

  // 切换语音输入
  const toggleVoiceInput = () => {
    if (recognition) {
      if (isRecording) {
        recognition.stop();
      } else {
        recognition.start();
      }
    } else {
      alert('您的浏览器不支持语音识别功能');
    }
  };

  const emotionRecommendations: Record<string, { topics: string[], title: string }> = {
    happy: {
      title: '保持好心情',
      topics: ['如何保持积极心态', '分享你的快乐', '培养感恩的习惯']
    },
    sad: {
      title: '走出情绪低谷',
      topics: ['我最近情绪低落', '如何应对悲伤', '寻找生活的意义']
    },
    angry: {
      title: '管理愤怒情绪',
      topics: ['我感到很愤怒', '如何控制情绪', '冷静下来的方法']
    },
    anxious: {
      title: '缓解焦虑',
      topics: ['我感到焦虑不安', '工作压力太大', '如何放松自己']
    },
    calm: {
      title: '保持内心平静',
      topics: ['冥想与放松', '享受当下', '内心成长']
    },
    tired: {
      title: '恢复精力',
      topics: ['我感到很疲惫', '睡眠问题', '如何恢复精力']
    },
    excited: {
      title: '分享你的兴奋',
      topics: ['分享好消息', '如何保持热情', '设定新目标']
    },
    neutral: {
      title: '了解自己',
      topics: ['自我认知', '探索内心', '生活平衡']
    }
  };

  const emotionLabels: Record<string, string> = {
    happy: '开心',
    sad: '悲伤',
    angry: '愤怒',
    anxious: '焦虑',
    calm: '平静',
    tired: '疲惫',
    excited: '兴奋',
    neutral: '中性'
  };

  const checkAchievements = useCallback(async () => {
    try {
      const result = await apiRequest('/achievements/check', { method: 'POST' });
      if (result.code === 200 && result.data?.newly_unlocked?.length > 0) {
        const achievement = result.data.newly_unlocked[0];
        setShowAchievement({
          name: achievement.name,
          icon: achievement.icon
        });
      }
    } catch (err) {
      console.error('检查成就失败:', err);
    }
  }, []);

  const handleSave = async () => {
    if (selectedEmotion) {
      setSavedEmotion(selectedEmotion);
      setSavedDiaryContent(diaryContent || '');
      setShowRecommendations(true);
    }
    saveDiary();
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2000);
    
    setTimeout(() => {
      checkAchievements();
    }, 500);
  };

  const handleTopicClick = (topic: string) => {
    navigate('/ai-counseling', { state: { presetMessage: topic } });
  };

  const handleAnalyzeDiary = () => {
    const emotionLabel = savedEmotion ? emotionLabels[savedEmotion] : '情绪';
    const message = savedDiaryContent 
      ? `你好，我今天记录了情绪日记，我的情绪是${emotionLabel}，日记内容是：${savedDiaryContent}。请帮我分析一下我的情绪状态，并给我一些建议。`
      : `你好，我今天记录了${emotionLabel}的情绪，请帮我分析一下并给我一些建议。`;
    navigate('/ai-counseling', { state: { presetMessage: message } });
  };

  const handleGetSuggestions = () => {
    const emotionLabel = savedEmotion ? emotionLabels[savedEmotion] : '情绪';
    const message = `你好，我最近的情绪是${emotionLabel}，请基于我的情绪状态给我一些实用的建议。`;
    navigate('/ai-counseling', { state: { presetMessage: message } });
  };

  const closeRecommendations = () => {
    setShowRecommendations(false);
    setSavedEmotion(null);
  };

  const handleIntensityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIntensity(parseInt(e.target.value));
  };

  return (
    <div className="emotion-diary">
      <div className="container">
        {/* 页面标题 */}
        <div className="page-header fade-in">
          <h1 className="page-title">情绪日记</h1>
          <p className="page-subtitle">记录今天的心情，了解情绪变化</p>
        </div>

        {/* 情绪选择器 */}
        <div className="emotion-selector fade-in">
          <div className="emotion-grid">
            {emotions.map(emotion => (
              <div
                key={emotion.value}
                className={`emotion-item ${selectedEmotion === emotion.value ? 'active' : ''}`}
                onClick={() => selectEmotion(emotion.value)}
              >
                <div className="emotion-icon" style={{ background: emotion.color }}>
                  {emotion.icon}
                </div>
                <div className="emotion-label">{emotion.label}</div>
                {selectedEmotion === emotion.value && (
                  <div className="emotion-intensity">
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={intensity}
                      onChange={handleIntensityChange}
                      className="intensity-slider"
                    />
                    <span className="intensity-value">{intensity}/10</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 日记编辑器 */}
        {selectedEmotion && (
          <div className="diary-editor fade-in">
            <div className="editor-card">
              <div className="textarea-container">
                <textarea
                  value={diaryContent}
                  onChange={(e) => setDiaryContent(e.target.value)}
                  className="diary-textarea"
                  placeholder="记录下今天的感受..."
                  rows={6}
                />
                <button
                  className={`voice-input-btn ${isRecording ? 'recording' : ''}`}
                  onClick={toggleVoiceInput}
                  title={isRecording ? '停止语音输入' : '开始语音输入'}
                >
                  {isRecording ? '🎤 录音中...' : '🎤'}
                </button>
              </div>

              <div className="editor-actions">
                <div className="tags-input">
                  <span className="tag-label">标签：</span>
                  <div className="tags-container">
                    {selectedTags.map(tag => (
                      <span key={tag} className="tag">
                        {tag}
                        <span className="tag-remove" onClick={() => removeTag(tag)}>×</span>
                      </span>
                    ))}
                    <input
                      type="text"
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addTag();
                        }
                      }}
                      placeholder="添加标签..."
                      className="tag-input"
                    />
                  </div>
                </div>

                <button
                  className="btn btn-primary btn-save"
                  onClick={handleSave}
                  disabled={!canSave}
                >
                  <span className="btn-text">保存日记</span>
                  <span className="btn-icon">💾</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 成功提示 */}
        {showSuccess && (
          <div className="toast-message">
            日记保存成功！
          </div>
        )}

        {/* AI话题推荐 */}
        {showRecommendations && savedEmotion && (
          <div className="recommendation-overlay" onClick={closeRecommendations}>
            <div className="recommendation-modal" onClick={(e) => e.stopPropagation()}>
              <div className="recommendation-header">
                <h3 className="recommendation-title">
                  🎉 日记保存成功！
                </h3>
                <button className="close-btn" onClick={closeRecommendations}>
                  <i className="fas fa-times"></i>
                </button>
              </div>
              <p className="recommendation-description">
                接下来你可以：
              </p>
              
              {/* 快捷操作 */}
              <div className="quick-actions-section">
                <button
                  className="quick-action-btn primary"
                  onClick={handleAnalyzeDiary}
                >
                  <span className="action-icon">🔍</span>
                  <div className="action-content">
                    <span className="action-title">让AI分析我的日记</span>
                    <span className="action-desc">基于日记内容给出专业分析</span>
                  </div>
                  <span className="action-arrow">→</span>
                </button>

                <button
                  className="quick-action-btn"
                  onClick={handleGetSuggestions}
                >
                  <span className="action-icon">💡</span>
                  <div className="action-content">
                    <span className="action-title">获取个性化建议</span>
                    <span className="action-desc">基于情绪状态的实用建议</span>
                  </div>
                  <span className="action-arrow">→</span>
                </button>
              </div>

              <div className="section-divider">
                <span>或选择相关话题</span>
              </div>

              <div className="recommendation-topics">
                {emotionRecommendations[savedEmotion]?.topics.map((topic, index) => (
                  <button
                    key={index}
                    className="topic-btn"
                    onClick={() => handleTopicClick(topic)}
                  >
                    <span className="topic-icon">💬</span>
                    <span className="topic-text">{topic}</span>
                  </button>
                ))}
              </div>
              
              <div className="recommendation-footer">
                <button className="btn btn-secondary" onClick={closeRecommendations}>
                  稍后再说
                </button>
                <button 
                  className="btn btn-primary" 
                  onClick={() => handleTopicClick('你好，我想聊聊我的情绪')}
                >
                  开始AI咨询
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 成就解锁提示 */}
        {showAchievement && (
          <div className="achievement-unlock-overlay">
            <div className="achievement-unlock-modal">
              <div className="achievement-icon-big">
                {showAchievement.icon}
              </div>
              <h3 className="achievement-unlock-title">🎉 成就解锁！</h3>
              <p className="achievement-unlock-name">{showAchievement.name}</p>
              <button 
                className="btn btn-primary"
                onClick={() => setShowAchievement(null)}
              >
                太棒了！
              </button>
            </div>
          </div>
        )}

        {/* 今日记录 */}
        {todayRecords.length > 0 && (
          <div className="today-records fade-in">
            <h3 className="records-title">今日记录</h3>
            <div className="records-list">
              {todayRecords.map(record => (
                <EmotionCard
                  key={record.id}
                  record={record}
                  onEdit={editRecord}
                  onDelete={deleteRecord}
                />
              ))}
            </div>
          </div>
        )}

        {/* 历史记录 */}
        <div className="history-section fade-in">
          <div className="history-header">
            <h3 className="history-title">历史记录</h3>
            <div className="history-filters">
              <select
                value={filterEmotion}
                onChange={(e) => setFilterEmotion(e.target.value)}
                className="filter-select"
              >
                <option value="">全部情绪</option>
                {emotions.map(emotion => (
                  <option key={emotion.value} value={emotion.value}>
                    {emotion.label}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="filter-date"
              />
            </div>
          </div>

          <div className="history-list">
            {filteredHistory.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📝</div>
                <p className="empty-text">暂无记录，开始记录你的情绪吧</p>
                <div className="empty-action">
                  <button className="btn btn-primary" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
                    开始记录
                  </button>
                </div>
              </div>
            ) : (
              <div className="history-cards">
                {filteredHistory.map(record => (
                  <EmotionCard
                    key={record.id}
                    record={record}
                    onEdit={editRecord}
                    onDelete={deleteRecord}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmotionDiary;