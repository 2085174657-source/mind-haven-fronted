import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { EmotionRecord } from '../types';
import { apiRequest } from '../utils/api';
import './Dashboard.scss';

type StatsApiData = {
  total_records: number;
  continuous_days: number;
  avg_intensity: number;
  main_mood: string;
  mood_distribution: { type: string; count: number }[];
  badges: string[];
};

type Achievement = {
  id: string;
  name: string;
  icon: string;
  description: string;
  unlocked: boolean;
};

type MoodRecordRow = {
  id: number;
  mood_type: EmotionRecord['emotion'];
  intensity: number;
  content: string;
  date: string;
  timestamp: string;
  tags_json?: string;
};

const safeParseTags = (tagsJson: unknown): string[] => {
  if (typeof tagsJson !== 'string') return [];
  try {
    const parsed = JSON.parse(tagsJson);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(t => String(t)).filter(Boolean).slice(0, 10);
  } catch {
    return [];
  }
};

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [records, setRecords] = useState<EmotionRecord[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [stats, setStats] = useState({
    totalRecords: 0,
    streakDays: 0,
    avgIntensity: 0,
    mainMood: '无数据',
    emotions: [] as { type: string, count: number }[]
  });

  useEffect(() => {
    const loadStats = async () => {
      const result = await apiRequest('/stats');
      if (result.code === 200) {
        const data = result.data as StatsApiData;
        setStats({
          totalRecords: data.total_records,
          streakDays: data.continuous_days,
          avgIntensity: data.avg_intensity,
          mainMood: data.main_mood,
          emotions: data.mood_distribution
        });
      }

      const achievementsResult = await apiRequest('/achievements');
      if (achievementsResult.code === 200) {
        setAchievements(achievementsResult.data.achievements);
      }

      const recentResult = await apiRequest('/moods');
      if (recentResult.code === 200) {
        const rows = recentResult.data as MoodRecordRow[];
        setRecords(rows.map((r) => ({
          id: r.id,
          emotion: r.mood_type,
          intensity: r.intensity,
          content: r.content,
          date: r.date,
          timestamp: r.timestamp,
          tags: safeParseTags(r.tags_json)
        })));
      }
    };
    loadStats();
  }, []);

  const getTopEmotionLabel = (): string => {
    const emotionLabels: Record<string, string> = {
      happy: '开心',
      sad: '悲伤',
      angry: '愤怒',
      anxious: '焦虑',
      calm: '平静',
      tired: '疲惫',
      excited: '兴奋',
      neutral: '中性',
      '无数据': '暂无数据'
    };

    return emotionLabels[stats.mainMood] || stats.mainMood;
  };

  const getStreakMessage = (): string => {
    if (stats.streakDays === 0) return '开始记录你的情绪吧！';
    if (stats.streakDays === 1) return '继续加油，连续记录中！';
    if (stats.streakDays < 7) return `太棒了！连续记录${stats.streakDays}天！`;
    if (stats.streakDays < 30) return `非常优秀！连续记录${stats.streakDays}天！`;
    return `超级厉害！连续记录${stats.streakDays}天！你是情绪管理的专家！`;
  };

  const getRecentRecords = (): EmotionRecord[] => {
    return records.slice(0, 5);
  };

  const getEmotionIcon = (emotion: string): string => {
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

  const getEmotionLabel = (emotion: string): string => {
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

  const getIntensityTrend = (days: number): { date: string; avg: number | null }[] => {
    const today = new Date();
    const dates: string[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      dates.push(d.toISOString().split('T')[0]);
    }
    const sums = new Map<string, { sum: number; count: number }>();
    for (const r of records) {
      if (!dates.includes(r.date)) continue;
      const prev = sums.get(r.date) || { sum: 0, count: 0 };
      prev.sum += r.intensity;
      prev.count += 1;
      sums.set(r.date, prev);
    }
    return dates.map((date) => {
      const v = sums.get(date);
      return { date, avg: v ? Number((v.sum / v.count).toFixed(1)) : null };
    });
  };

  const trend7 = getIntensityTrend(7);

  const renderTrendPath = (series: { date: string; avg: number | null }[]) => {
    const w = 320;
    const h = 120;
    const padX = 10;
    const padY = 10;
    const innerW = w - padX * 2;
    const innerH = h - padY * 2;
    const points = series.map((p, idx) => {
      const x = padX + (series.length === 1 ? 0 : (idx * innerW) / (series.length - 1));
      const v = p.avg ?? 0;
      const y = padY + (1 - Math.min(Math.max(v, 0), 10) / 10) * innerH;
      return { x, y, v, has: p.avg !== null };
    });
    const d = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' ');
    return { d, points, w, h };
  };

  const trendSvg = renderTrendPath(trend7);
  const trendHasData = trend7.some(p => p.avg !== null);

  return (
    <div className="dashboard">
      <div className="container">
        {/* 页面标题 */}
        <div className="page-header fade-in">
          <h1 className="page-title">个人中心</h1>
          <p className="page-subtitle">查看你的心理健康数据概览</p>
        </div>

        {/* 统计卡片 */}
        <div className="stats-grid fade-in">
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-info">
              <div className="stat-number">{stats.totalRecords}</div>
              <div className="stat-label">总记录数</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">🔥</div>
            <div className="stat-info">
              <div className="stat-number">{stats.streakDays}</div>
              <div className="stat-label">连续天数</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">💪</div>
            <div className="stat-info">
              <div className="stat-number">{stats.avgIntensity}</div>
              <div className="stat-label">平均强度</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">🎯</div>
            <div className="stat-info">
              <div className="stat-number">{getTopEmotionLabel()}</div>
              <div className="stat-label">主要情绪</div>
            </div>
          </div>
        </div>

        {/* 成就横幅 */}
        <div className="achievement-banner fade-in">
          <div className="banner-icon">🏆</div>
          <div className="banner-content">
            <h3>情绪管理达人</h3>
            <p>{getStreakMessage()}</p>
          </div>
        </div>

        {/* 主要内容区域 */}
        <div className="dashboard-content">
          {/* 左侧：情绪趋势和快速操作 */}
          <div className="left-column">
            <div className="trend-card card fade-in">
              <h3 className="card-title">近7天强度趋势</h3>
              <div className="trend-chart">
                <svg viewBox={`0 0 ${trendSvg.w} ${trendSvg.h}`} role="img" aria-label="情绪强度趋势图">
                  <path d={trendSvg.d} className="trend-path" />
                  {trendSvg.points.map((p, idx) => (
                    <circle
                      key={idx}
                      cx={p.x}
                      cy={p.y}
                      r={3.5}
                      className={`trend-point ${p.has ? 'has-data' : 'no-data'}`}
                    />
                  ))}
                </svg>
              </div>
              <div className="trend-meta">
                <div className="trend-hint">{trendHasData ? '平均强度（1-10）' : '暂无近7天记录'}</div>
                <div className="trend-values">
                  {trend7.map((p) => (
                    <span key={p.date} className="trend-value">
                      {p.avg === null ? '--' : p.avg}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* 情绪分布 */}
            <div className="emotion-distribution card fade-in">
              <h3 className="card-title">情绪分布</h3>
              <div className="emotion-bars">
                {stats.emotions
                  .sort((a, b) => b.count - a.count)
                  .map(({ type: emotion, count }) => (
                    <div key={emotion} className="emotion-bar-item">
                      <div className="emotion-info">
                        <span className="emotion-icon-small">{getEmotionIcon(emotion)}</span>
                        <span className="emotion-name">{getEmotionLabel(emotion)}</span>
                      </div>
                      <div className="emotion-bar">
                        <div
                          className="emotion-bar-fill"
                          style={{
                            width: `${(count / Math.max(1, ...stats.emotions.map(e => e.count))) * 100}%`
                          }}
                        ></div>
                      </div>
                      <span className="emotion-count">{count}</span>
                    </div>
                  ))}
              </div>
            </div>

            {/* 快速操作 */}
            <div className="quick-actions card fade-in">
              <h3 className="card-title">快速操作</h3>
              <div className="action-buttons">
                <button className="action-btn primary" onClick={() => navigate('/emotion-diary')}>
                  <span className="btn-icon">📝</span>
                  <span className="btn-text">记录情绪</span>
                </button>
                <button className="action-btn secondary" onClick={() => navigate('/ai-counseling')}>
                  <span className="btn-icon">🤖</span>
                  <span className="btn-text">AI咨询</span>
                </button>
                <button className="action-btn secondary" onClick={() => navigate('/mental-assessment')}>
                  <span className="btn-icon">📊</span>
                  <span className="btn-text">心理健康评估</span>
                </button>
              </div>
            </div>
          </div>

          {/* 右侧：最近记录和成就 */}
          <div className="right-column">
            {/* 最近记录 */}
            <div className="recent-records card fade-in">
              <h3 className="card-title">最近记录</h3>
              {getRecentRecords().length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📝</div>
                  <p className="empty-text">还没有记录，开始记录你的情绪吧！</p>
                </div>
              ) : (
                <div className="records-list">
                  {getRecentRecords().map(record => (
                    <div key={record.id} className="record-item">
                      <div className="record-emotion">
                        <span className="record-icon">{getEmotionIcon(record.emotion)}</span>
                        <span className="record-label">{getEmotionLabel(record.emotion)}</span>
                      </div>
                      <div className="record-content">
                        <p className="record-text">{record.content}</p>
                        <div className="record-meta">
                          <span className="record-date">{record.date}</span>
                          <span className="record-intensity">强度: {record.intensity}/10</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 成就系统 */}
            <div className="achievements card fade-in">
              <h3 className="card-title">成就徽章</h3>
              <div className="achievements-grid">
                {achievements.map((achievement) => (
                  <div key={achievement.id} className={`achievement-item ${achievement.unlocked ? 'earned' : ''}`}>
                    <div className="achievement-icon">{achievement.icon}</div>
                    <div className="achievement-info">
                      <div className="achievement-title">{achievement.name}</div>
                      <div className="achievement-desc">{achievement.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
