// 情绪类型
export interface Emotion {
  value: 'happy' | 'sad' | 'angry' | 'anxious' | 'calm' | 'tired' | 'excited' | 'neutral';
  icon: string;
  label: string;
  color: string;
}

// 情绪记录
export interface EmotionRecord {
  id: number;
  emotion: Emotion['value'];
  intensity: number;
  content: string;
  tags: string[];
  date: string;
  timestamp: string;
}

// 对话消息
export interface ChatMessage {
  id: number | string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
  isHistory?: boolean;
}

// 对话历史
export interface Conversation {
  id: number | string;
  title: string;
  time: string;
  icon?: string;
  color?: string;
}

export interface AssessmentOption {
  label: string;
  score: number;
}

export interface AssessmentQuestion {
  id: number;
  text: string;
  options: AssessmentOption[];
}

export interface AssessmentAnswer {
  question_id: number;
  score: number;
}

export interface AssessmentSubmitResult {
  id: number;
  totalScore: number;
  result: string;
}

export interface ChatHistoryRow {
  id: number;
  user_id: number;
  session_id: string;
  role: 'user' | 'ai';
  content: string;
  category: string;
  create_time: string;
}

// 情绪日记Hook返回值
export interface UseEmotionDiaryReturn {
  emotions: Emotion[];
  selectedEmotion: "happy" | "sad" | "angry" | "anxious" | "calm" | "tired" | "excited" | "neutral" | null;
  intensity: number;
  diaryContent: string;
  selectedTags: string[];
  newTag: string;
  todayRecords: EmotionRecord[];
  historyRecords: EmotionRecord[];
  filterEmotion: string;
  filterDate: string;
  canSave: boolean;
  filteredHistory: EmotionRecord[];

  selectEmotion: (emotion: Emotion['value']) => void;
  addTag: () => void;
  removeTag: (tag: string) => void;
  saveDiary: () => void;
  editRecord: (record: EmotionRecord) => void;
  deleteRecord: (record: EmotionRecord) => void;

  // 👇 这三个就是你缺失的！
  setNewTag: (tag: string) => void;
  setFilterEmotion: (emotion: string) => void;
  setFilterDate: (date: string) => void;

  // 👇 这两个页面也在用！
  setIntensity: (value: number) => void;
  setDiaryContent: (content: string) => void;
}
