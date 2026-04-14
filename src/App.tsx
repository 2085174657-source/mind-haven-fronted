import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import EmotionDiary from './pages/EmotionDiary';
import AICounseling from './pages/AICounseling';
import MentalAssessment from './pages/MentalAssessment';
import SimpleContentPage from './pages/SimpleContentPage';
import NotFound from './pages/NotFound';
import Login from './pages/Login';
import Register from './pages/Register';
import ProtectedRoute from './components/ProtectedRoute';

const App: React.FC = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/"
        element={(
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        )}
      >
        <Route index element={<Home />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="emotion-diary" element={<EmotionDiary />} />
        <Route path="ai-counseling" element={<AICounseling />} />
        <Route path="mental-assessment" element={<MentalAssessment />} />
        <Route path="assessment" element={<Navigate to="/mental-assessment" replace />} />
        <Route
          path="help-center"
          element={<SimpleContentPage title="帮助中心" description="你可以通过 AI 咨询、情绪日记和个人中心来完成日常心理健康管理。如需人工支持，请通过联系我们页面获取帮助。" />}
        />
        <Route
          path="privacy-policy"
          element={<SimpleContentPage title="隐私政策" description="我们高度重视你的隐私。情绪日记数据默认存储在本地浏览器，建议你在个人设备使用，并定期备份重要内容。" />}
        />
        <Route
          path="terms-of-service"
          element={<SimpleContentPage title="使用条款" description="请合理使用本平台功能。平台内容用于心理健康支持与自我管理，不构成医疗诊断或治疗建议。" />}
        />
        <Route
          path="contact"
          element={<SimpleContentPage title="联系我们" description="客服邮箱：support@mindhaven.com；服务热线：400-123-4567。我们会尽快为你提供帮助。" />}
        />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default App;