import { EmotionRecord } from '../types';
import { apiRequest } from './api';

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

// 获取所有记录
export const getEmotionRecords = async (filters: { mood_type?: string, date?: string } = {}): Promise<EmotionRecord[]> => {
  const params = new URLSearchParams();
  if (filters.mood_type) params.set('mood_type', filters.mood_type);
  if (filters.date) params.set('date', filters.date);
  const query = params.toString();
  const result = await apiRequest(`/moods${query ? `?${query}` : ''}`);
  if (result.code === 200) {
    return (result.data as MoodRecordRow[]).map((r) => ({
      id: r.id,
      emotion: r.mood_type,
      intensity: r.intensity,
      content: r.content,
      date: r.date,
      timestamp: r.timestamp,
      tags: safeParseTags(r.tags_json)
    }));
  }
  return [];
};

// 保存记录
export const saveEmotionRecord = async (record: Omit<EmotionRecord, 'id'>): Promise<boolean> => {
  const result = await apiRequest('/moods', {
    method: 'POST',
    body: JSON.stringify({
      mood_type: record.emotion,
      intensity: record.intensity,
      content: record.content,
      tags: record.tags,
      date: record.date
    }),
  });
  return result.code === 200;
};

// 删除记录
export const deleteEmotionRecord = async (recordId: number): Promise<boolean> => {
  const result = await apiRequest(`/moods/${recordId}`, {
    method: 'DELETE',
  });
  return result.code === 200;
};

export const updateEmotionRecord = async (updatedRecord: EmotionRecord): Promise<boolean> => {
  const result = await apiRequest(`/moods/${updatedRecord.id}`, {
    method: 'PUT',
    body: JSON.stringify({
      mood_type: updatedRecord.emotion,
      intensity: updatedRecord.intensity,
      content: updatedRecord.content,
      tags: updatedRecord.tags,
      date: updatedRecord.date
    }),
  });
  return result.code === 200;
};

// 按日期获取记录
export const getRecordsByDate = async (date: string): Promise<EmotionRecord[]> => {
  return getEmotionRecords({ date });
};

// 按情绪类型获取记录
export const getRecordsByEmotion = async (emotion: string): Promise<EmotionRecord[]> => {
  return getEmotionRecords({ mood_type: emotion });
};
