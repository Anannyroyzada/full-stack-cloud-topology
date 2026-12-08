import { Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from '@components/layout';
import { Dashboard } from '@pages/Dashboard';
import { Boards } from '@pages/Boards';
import { BoardDetail } from '@pages/BoardDetail';
import { Settings } from '@pages/Settings';
import { Help } from '@pages/Help';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="boards" element={<Boards />} />
        <Route path="boards/:boardId" element={<BoardDetail />} />
        <Route path="settings" element={<Settings />} />
        <Route path="help" element={<Help />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}