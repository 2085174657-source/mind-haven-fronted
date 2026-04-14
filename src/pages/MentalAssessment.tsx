import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AssessmentAnswer, AssessmentOption, AssessmentQuestion, AssessmentSubmitResult } from '../types';
import { apiRequest } from '../utils/api';
import './MentalAssessment.scss';

const MentalAssessment: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<AssessmentAnswer[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [questions, setQuestions] = useState<AssessmentQuestion[]>([]);
  const [resultData, setResultData] = useState<AssessmentSubmitResult | null>(null);

  // 加载题目
  useEffect(() => {
    const loadQuestions = async () => {
      const result = await apiRequest('/assessment/questions');
      if (result.code === 200) {
        setQuestions(result.data as AssessmentQuestion[]);
      }
    };
    loadQuestions();
  }, []);

  const handleAnswer = async (option: AssessmentOption) => {
    const newAnswers = [...answers];
    newAnswers[currentStep] = { question_id: questions[currentStep].id, score: option.score };
    setAnswers(newAnswers);

    if (currentStep < questions.length - 1) {
      setTimeout(() => {
        setCurrentStep(currentStep + 1);
      }, 300);
    } else {
      // 提交答案
      const result = await apiRequest('/assessment/submit', {
        method: 'POST',
        body: JSON.stringify({ answers: newAnswers }),
      });
      if (result.code === 200) {
        setResultData(result.data as AssessmentSubmitResult);
        setShowResult(true);
      }
    }
  };

  const getAssessmentResultInfo = () => {
    const score = resultData?.totalScore || 0;
    if (score <= 4) {
      return {
        level: '无抑郁症状',
        description: '您的心理健康状况良好，没有明显的抑郁症状。',
        recommendation: '继续保持良好的生活习惯，定期进行心理健康检查。',
        color: '#50C878'
      };
    } else if (score <= 9) {
      return {
        level: '轻度抑郁',
        description: '您可能有轻微的抑郁症状，建议关注自己的情绪变化。',
        recommendation: '建议您：1）保持规律作息；2）适度运动；3）与亲友多交流；4）如症状持续，建议寻求专业帮助。',
        color: '#FFB347'
      };
    } else if (score <= 14) {
      return {
        level: '中度抑郁',
        description: '您有明显的抑郁症状，建议寻求专业心理帮助。',
        recommendation: '建议您尽快联系心理咨询师或精神科医生，同时：1）保持规律作息；2）避免独处；3）建立支持系统；4）考虑药物治疗。',
        color: '#FF6B6B'
      };
    } else {
      return {
        level: '重度抑郁',
        description: '您有严重的抑郁症状，强烈建议立即寻求专业帮助。',
        recommendation: '请立即联系心理咨询师、精神科医生或前往医院。您也可以拨打心理危机干预热线：12320。',
        color: '#FF0000'
      };
    }
  };

  const restartAssessment = () => {
    setCurrentStep(0);
    setAnswers([]);
    setShowResult(false);
    setResultData(null);
  };

  if (questions.length === 0) return <div className="loading">加载中...</div>;

  if (showResult) {
    const result = getAssessmentResultInfo();
    const score = resultData?.totalScore || 0;
    return (
      <div className="mental-assessment">
        <div className="container">
          <div className="result-container fade-in">
            <div className="result-card">
              <h2 className="result-title">评估结果</h2>
              <div className="result-score">
                总分: {resultData?.totalScore}分
              </div>
              <div className="result-level" style={{ color: result.color }}>
                {result.level}
              </div>
              <div className="result-description">
                {result.description}
              </div>
              <div className="result-recommendation">
                <h4>建议：</h4>
                <p>{result.recommendation}</p>
              </div>
              <div className="result-actions">
                <button className="btn btn-primary" onClick={restartAssessment}>
                  重新评估
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => navigate('/ai-counseling', {
                    state: {
                      presetMessage: `我刚完成了心理测评，总分 ${score} 分，结果为「${result.level}」。我想聊聊下一步该怎么做。`
                    }
                  })}
                >
                  与 AI 讨论
                </button>
                <button className="btn btn-secondary" onClick={() => navigate('/')}>
                  返回首页
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mental-assessment">
      <div className="container">
        <div className="assessment-container">
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${((currentStep + 1) / questions.length) * 100}%` }}
            ></div>
          </div>
          <div className="progress-text">
            问题 {currentStep + 1} / {questions.length}
          </div>

          <div className="question-card fade-in">
            <h3 className="question-title">
              {questions[currentStep].text}
            </h3>
            <div className="options-grid">
              {questions[currentStep].options.map((option, index) => (
                <button
                  key={index}
                  className="option-btn"
                  onClick={() => handleAnswer(option)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="assessment-info">
            <p>请根据您最近两周的情况选择最符合的选项</p>
          </div>
        </div>
      </div>
    </div>
  );
};


export default MentalAssessment;
