import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import Dashboard from './pages/home/Dashboard';

const ROUTE_PATHS = { HOME: '/' } as const;

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Router>
        <Routes>
          <Route path={ROUTE_PATHS.HOME} element={<Dashboard />} />
          <Route path="*" element={<Navigate to={ROUTE_PATHS.HOME} replace />} />
        </Routes>
      </Router>
    </MotionConfig>
  );
}

export default App;
