import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { ChatHistoryRow, ChatMessage, Conversation } from '../types';
import AIChatBubble from '../components/AIChatBubble';
import { apiRequest } from '../utils/api';
import { getCurrentUserNickname } from '../utils/auth';
import './AICounseling.scss';

const AICounseling: React.FC = () => {
  const location = useLocation();
  const nickname = getCurrentUserNickname();
  const getWelcomeMessage = useCallback((): ChatMessage => ({
    id: Date.now(),
    type: 'ai',
    content: '你好！我是你的AI心理助手，有什么我可以帮助你的吗？',
    timestamp: new Date()
  }), []);

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversation, setCurrentConversation] = useState<number | string>(Date.now());
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputTextareaRef = useRef<HTMLTextAreaElement>(null);
  const presetConsumedRef = useRef(false);

  const presetMessage = (location.state as { presetMessage?: string } | null)?.presetMessage;

  const suggestions = [
    '我感到焦虑',
    '工作压力大',
    '情绪低落',
    '睡眠问题',
    '人际关系',
    '自我认知'
  ];

  // 智能生成对话标题
  const generateConversationTitle = (messages: ChatHistoryRow[]): { title: string; icon: string; color: string } => {
    const userMessages = messages.filter(m => m.role === 'user');
    if (userMessages.length === 0) {
      return { title: '新对话', icon: '💬', color: '#9CA3AF' };
    }

    const firstMessage = userMessages[0].content.toLowerCase();

    const titlePatterns = [
      { keywords: ['焦虑', '紧张', '不安', '担心', '害怕'], title: '缓解焦虑', icon: '😰', color: '#4D96FF' },
      { keywords: ['悲伤', '难过', '伤心', '痛苦', '哭', '失落', '抑郁'], title: '情绪低落', icon: '😢', color: '#6BCB77' },
      { keywords: ['愤怒', '生气', '发火', '暴躁', '不满'], title: '管理愤怒', icon: '😠', color: '#FF6B6B' },
      { keywords: ['压力', '工作', '学习', '考试', '任务', '累'], title: '压力管理', icon: '💪', color: '#FFD93D' },
      { keywords: ['睡眠', '失眠', '睡不着', '熬夜', '困'], title: '睡眠问题', icon: '😴', color: '#A78BFA' },
      { keywords: ['人际关系', '朋友', '恋爱', '家庭', '父母', '同事', '关系'], title: '人际关系', icon: '👥', color: '#FF69B4' },
      { keywords: ['自我', '自信', '自卑', '认可', '价值'], title: '自我认知', icon: '🧠', color: '#06B6D4' },
      { keywords: ['开心', '快乐', '高兴', '兴奋', '幸福'], title: '分享快乐', icon: '😊', color: '#F59E0B' },
      { keywords: ['平静', '放松', '冥想', '安静'], title: '内心平静', icon: '😌', color: '#10B981' },
    ];

    for (const pattern of titlePatterns) {
      if (pattern.keywords.some(keyword => firstMessage.includes(keyword))) {
        return { title: pattern.title, icon: pattern.icon, color: pattern.color };
      }
    }

    const userMessagesCombined = userMessages.map(m => m.content).join(' ').substring(0, 20);
    const shortTitle = userMessagesCombined.length > 15 ? userMessagesCombined.substring(0, 15) + '...' : userMessagesCombined;
    
    return { 
      title: shortTitle || '新对话', 
      icon: '💭', 
      color: '#6366F1' 
    };
  };

  // 加载对话历史列表
  const loadConversationHistory = useCallback(async () => {
    const result = await apiRequest('/chat/history');
    if (result.code === 200 && Array.isArray(result.data) && result.data.length > 0) {
      const data = result.data as ChatHistoryRow[];
      const groups: Record<string, ChatHistoryRow[]> = {};
      data.forEach((msg) => {
        if (!groups[msg.session_id]) groups[msg.session_id] = [];
        groups[msg.session_id].push(msg);
      });

      const convList: (Conversation & { icon?: string; color?: string })[] = Object.keys(groups).map(sid => {
        const firstMsgTime = new Date(groups[sid][0].create_time + ' UTC');
        
        const { title, icon, color } = generateConversationTitle(groups[sid]);
        
        return {
          id: isNaN(Number(sid)) ? sid : Number(sid),
          title,
          icon,
          color,
          time: firstMsgTime.toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
          })
        };
      });
      
      convList.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
      setConversations(convList);
      
      // 如果有会话，设置第一个会话为当前会话
      if (convList.length > 0) {
        setCurrentConversation(convList[0].id);
      }
    }
  }, []);

  // 加载当前会话的消息
  const loadMessages = useCallback(async (sid: number | string) => {
    console.log('Loading messages for session:', sid);
    const result = await apiRequest(`/chat/history`);
    console.log('API response:', result);
    if (result.code === 200 && Array.isArray(result.data)) {
      const data = result.data as ChatHistoryRow[];
      console.log('All messages:', data);
      const filtered = data.filter((msg) => msg.session_id === sid.toString());
      console.log('Filtered messages:', filtered);
      if (filtered.length > 0) {
        const messages = filtered.map((msg) => ({
          id: msg.id,
          type: msg.role,
          content: msg.content || '',
          timestamp: new Date(msg.create_time + ' UTC'),
          isHistory: true // 标记为历史消息
        }));
        console.log('Converted messages:', messages);
        setMessages(messages);
      } else {
        // 不显示欢迎语，保持为空数组
        setMessages([]);
      }
    }
  }, []);

  useEffect(() => {
    loadConversationHistory();
  }, [loadConversationHistory]);
  
  useEffect(() => {
    if (currentConversation) {
      loadMessages(currentConversation);
    }
  }, [currentConversation, loadMessages]);

  // 自动滚动到底部函数
  const scrollToBottom = useCallback((isSmooth: boolean = true) => {
    const chatMessages = messagesEndRef.current?.parentElement;
    if (chatMessages) {
      chatMessages.scrollTo({
        top: chatMessages.scrollHeight,
        behavior: isSmooth ? 'smooth' : 'auto'
      });
    }
  }, []);

  // 记忆化onType函数，防止每次渲染都创建新函数
  const handleType = useCallback(() => {
    scrollToBottom(true);
  }, [scrollToBottom]);

  // 自动滚动到底部监听
  useEffect(() => {
    // 只有当消息数量大于1时才滚动（避免初始加载时滚动）
    // 或者当正在输入时（AI正在回复）
    if ((messages.length > 1 || isTyping) && !presetConsumedRef.current) {
      scrollToBottom(isTyping);
    }
  }, [messages, isTyping, scrollToBottom]);

  // 自动调整输入框高度
  const autoResize = () => {
    const textarea = inputTextareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
    }
  };

  // 发送消息
  const sendMessage = useCallback(async (content?: string, sessionOverride?: number | string) => {
    const inputContent = (content ?? userInput).trim();
    if (!inputContent || isTyping) return;

    const sessionId = (sessionOverride ?? currentConversation).toString();

    const userMessage: ChatMessage = {
      id: Date.now(),
      type: 'user',
      content: inputContent,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setUserInput('');
    setIsTyping(true);

    // 调用后端 API 发送消息
    const result = await apiRequest('/chat/send', {
      method: 'POST',
      body: JSON.stringify({
        content: inputContent,
        session_id: sessionId
      })
    });

    if (result.code === 200) {
      const aiMessage: ChatMessage = {
        id: result.data.id,
        type: 'ai',
        content: result.data.content || '',
        timestamp: new Date(),
        isHistory: false // 新消息，不标记为历史，触发打字机效果
      };
      setMessages(prev => [...prev, aiMessage]);
      loadConversationHistory(); // 刷新对话列表
    }
    
    setIsTyping(false);
  }, [userInput, isTyping, currentConversation, loadConversationHistory]);

  // 使用建议
  const handleSelectSuggestion = (text: string) => {
    setUserInput(text);
    void sendMessage(text);
  };

  // 切换对话
  const switchConversation = (id: number | string) => {
    setCurrentConversation(id);
  };

  // 删除对话 (删除整个会话)
  const deleteConversation = async (id: number | string) => {
    if (window.confirm('确定要删除这个对话吗？')) {
      const result = await apiRequest(`/chat/session/${id}`, {
        method: 'DELETE'
      });

      if (result.code === 200) {
        // 如果删除的是当前正在进行的对话，重置聊天界面
        if (String(currentConversation) === String(id)) {
          startNewChat();
        }
        // 刷新列表
        loadConversationHistory();
      } else {
        alert(result.msg || '删除失败');
      }
    }
  };

  // 创建新对话
  const startNewChat = useCallback((showWelcome: boolean = true) => {
    const newId = Date.now();
    setCurrentConversation(newId);
    setMessages(showWelcome ? [getWelcomeMessage()] : []);
    return newId;
  }, [getWelcomeMessage]);

  useEffect(() => {
    if (presetConsumedRef.current) return;
    if (!presetMessage) return;
    const message = String(presetMessage).trim();
    if (!message) return;
    presetConsumedRef.current = true;
    const newId = startNewChat(false); // 不显示欢迎语
    void sendMessage(message, newId);
  }, [presetMessage, sendMessage, startNewChat]);


  return (
    <div className="ai-counseling">
      <div className="container">
        <div className="counseling-layout">
          {/* 侧边栏 */}
          <aside className="sidebar">
            <div className="user-profile">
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
              <div className="user-info">
                <h4 className="user-name">{nickname || '用户'}</h4>
                <p className="user-status">在线</p>
              </div>
            </div>

            <div className="conversation-list">
              <h3 className="list-title">对话历史</h3>
              <div className="list-items">
                {conversations.map(conv => (
                  <div
                    key={conv.id}
                    className={`conversation-item ${String(currentConversation) === String(conv.id) ? 'active' : ''}`}
                    onClick={() => switchConversation(conv.id)}
                    style={conv.color ? { '--conv-accent-color': conv.color } as React.CSSProperties : undefined}
                  >
                    <div className="conv-icon-wrapper">
                      <div className="conv-icon" style={{ background: conv.color ? `${conv.color}20` : undefined }}>
                        {conv.icon || '💬'}
                      </div>
                    </div>
                    <div className="conv-preview">
                      <div className="conv-title">{conv.title}</div>
                      <div className="conv-time">{conv.time}</div>
                    </div>
                    <button
                      className="conv-delete"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteConversation(conv.id);
                      }}
                    >
                      <i className="fas fa-trash"></i>
                    </button>
                  </div>
                ))}
              </div>
              <button className="new-chat-btn" onClick={() => startNewChat(true)}>
                <i className="fas fa-plus"></i>
                新建对话
              </button>
            </div>
          </aside>

          {/* 主聊天区域 */}
          <main className="chat-main">
            <div className="chat-header">
              <div className="ai-info">
                <div className="ai-avatar">
                  <i className="fas fa-robot"></i>
                </div>
                <div className="ai-details">
                  <h3 className="ai-name">AI心理助手</h3>
                  <p className="ai-status">专业心理咨询中...</p>
                </div>
              </div>
            </div>

            <div className="chat-messages">
              {messages.length === 0 ? (
                <div className="welcome-message fade-in">
                  <div className="welcome-icon">🤖</div>
                  <h3>欢迎使用AI心理咨询</h3>
                  <p>我是你的AI心理助手，可以为你提供专业的心理支持和倾听。</p>
                  <div className="suggestions">
                    {suggestions.map(suggestion => (
                      <button
                        key={suggestion}
                        className="suggestion-btn"
                        onClick={() => handleSelectSuggestion(suggestion)}
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((msg, index) => (
                  <AIChatBubble 
                    key={msg.id} 
                    message={msg} 
                    onType={handleType}
                  />
                ))
              )}
              {isTyping && (
                <div className="typing-indicator-wrapper">
                  <div className="ai-thinking-bubble">
                    <div className="avatar-icon">
                      <i className="fas fa-robot"></i>
                    </div>
                    <div className="thinking-content">
                      <span className="thinking-text">AI 助手正在思考</span>
                      <div className="typing-dots">
                        <div className="dot"></div>
                        <div className="dot"></div>
                        <div className="dot"></div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="chat-input-area">
              <div className="input-wrapper">
                <textarea
                  ref={inputTextareaRef}
                  value={userInput}
                  onChange={(e) => {
                    setUserInput(e.target.value);
                    autoResize();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      void sendMessage();
                    }
                  }}
                  placeholder="输入你的问题或感受..."
                  rows={1}
                />
              </div>

              <div className="input-footer">
                <button
                  className="send-btn"
                  onClick={() => void sendMessage()}
                  disabled={!userInput.trim() || isTyping}
                >
                  <i className="fas fa-paper-plane"></i>
                </button>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default AICounseling;
