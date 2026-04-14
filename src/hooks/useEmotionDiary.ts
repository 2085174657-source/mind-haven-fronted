import { useState, useEffect, useCallback } from 'react';
import { Emotion, EmotionRecord, UseEmotionDiaryReturn } from '../types';
import {
  getEmotionRecords,
  saveEmotionRecord,
  deleteEmotionRecord,
  updateEmotionRecord,
  getRecordsByDate
} from '../utils/storage';

export const useEmotionDiary = (): UseEmotionDiaryReturn => {
  const emotions: Emotion[] = [
    { value: 'happy', icon: '😊', label: '开心', color: '#FFD93D' },
    { value: 'sad', icon: '😢', label: '悲伤', color: '#6BCB77' },
    { value: 'angry', icon: '😠', label: '愤怒', color: '#FF6B6B' },
    { value: 'anxious', icon: '😰', label: '焦虑', color: '#4D96FF' },
    { value: 'calm', icon: '😌', label: '平静', color: '#6BCB77' },
    { value: 'tired', icon: '😴', label: '疲惫', color: '#A78BFA' },
    { value: 'excited', icon: '🤗', label: '兴奋', color: '#FF69B4' },
    { value: 'neutral', icon: '😐', label: '中性', color: '#9CA3AF' }
  ];

  const [selectedEmotion, setSelectedEmotion] = useState<Emotion['value'] | null>(null);
  const [intensity, setIntensity] = useState(5);
  const [diaryContent, setDiaryContent] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');
  const [todayRecords, setTodayRecords] = useState<EmotionRecord[]>([]);
  const [historyRecords, setHistoryRecords] = useState<EmotionRecord[]>([]);
  const [filterEmotion, setFilterEmotion] = useState('');
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);
  const [editingRecordId, setEditingRecordId] = useState<number | null>(null);

  // 加载今日记录
  const loadTodayRecords = useCallback(async () => {
    const today = new Date().toISOString().split('T')[0];
    const records = await getRecordsByDate(today);
    setTodayRecords(records);
  }, []);

  // 加载历史记录
  const loadHistoryRecords = useCallback(async () => {
    const records = await getEmotionRecords();
    setHistoryRecords(records.sort((a, b) =>
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    ));
  }, []);

  // 选择情绪
  const selectEmotion = useCallback((emotion: Emotion['value']) => {
    setSelectedEmotion(emotion);
    loadTodayRecords();
  }, [loadTodayRecords]);

  // 添加标签
  const addTag = useCallback(() => {
    if (newTag.trim() && !selectedTags.includes(newTag.trim())) {
      setSelectedTags(prev => [...prev, newTag.trim()]);
      setNewTag('');
    }
  }, [newTag, selectedTags]);

  // 删除标签
  const removeTag = useCallback((tag: string) => {
    setSelectedTags(prev => prev.filter(t => t !== tag));
  }, []);

  // 重置表单
  const resetForm = useCallback(() => {
    setDiaryContent('');
    setSelectedTags([]);
    setIntensity(5);
    setEditingRecordId(null);
  }, []);

  // 保存日记
  const saveDiary = useCallback(async () => {
    if (!selectedEmotion || !diaryContent.trim()) return;

    const diaryData: Omit<EmotionRecord, 'id'> = {
      emotion: selectedEmotion,
      intensity,
      content: diaryContent,
      tags: selectedTags,
      date: new Date().toISOString().split('T')[0],
      timestamp: new Date().toISOString()
    };

    const success = editingRecordId
      ? await updateEmotionRecord({ ...diaryData, id: editingRecordId })
      : await saveEmotionRecord(diaryData);
    if (success) {
      resetForm();
      loadTodayRecords();
      loadHistoryRecords();
    }
  }, [selectedEmotion, intensity, diaryContent, selectedTags, editingRecordId, resetForm, loadTodayRecords, loadHistoryRecords]);

  // 编辑记录
  const editRecord = useCallback(async (record: EmotionRecord) => {
    setSelectedEmotion(record.emotion);
    setIntensity(record.intensity);
    setDiaryContent(record.content);
    setSelectedTags([...record.tags]);
    setEditingRecordId(record.id);
  }, []);

  // 删除记录
  const deleteRecord = useCallback(async (record: EmotionRecord) => {
    if (window.confirm('确定要删除这条记录吗？')) {
      await deleteEmotionRecord(record.id);
      loadTodayRecords();
      loadHistoryRecords();
    }
  }, [loadTodayRecords, loadHistoryRecords]);

  // 过滤历史记录
  const filteredHistory = historyRecords.filter(record => {
    const emotionMatch = !filterEmotion || record.emotion === filterEmotion;
    const dateMatch = !filterDate || record.date === filterDate;
    return emotionMatch && dateMatch;
  });

  const canSave = Boolean(selectedEmotion && diaryContent.trim());

  useEffect(() => {
    loadTodayRecords();
    loadHistoryRecords();
  }, [loadTodayRecords, loadHistoryRecords]);

  return {
    emotions,
    selectedEmotion,
    intensity,
    diaryContent,
    selectedTags,
    newTag,
    todayRecords,
    historyRecords,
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
    setDiaryContent,
  };
}
