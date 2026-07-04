import { useAuthStore } from '../store/authStore';
import { useLocation } from 'react-router-dom';
import './Navbar.css';

const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/interview': 'Interview Lab',
  '/coding': 'Code Lab',
  '/analytics': 'Analytics',
  '/profile': 'Profile',
};

export default function Navbar() {
  const user = useAuthStore((s) => s.user);
  const location = useLocation();
  const title = Object.entries(pageTitles).find(
    ([path]) => location.pathname.startsWith(path)
  )?.[1] || 'InterviewAI Pro';

  return (
    <header className="navbar">
      <div className="navbar-left">
        <h1 className="navbar-title">{title}</h1>
        <div className="navbar-breadcrumb">
          <span className="breadcrumb-dot" />
          <span className="breadcrumb-text">AI-Powered Practice</span>
        </div>
      </div>
      <div className="navbar-right">
        <div className="navbar-status">
          <div className="status-dot" />
          <span>Online</span>
        </div>
        <div className="navbar-avatar">
          {user?.name?.charAt(0).toUpperCase() || '?'}
        </div>
      </div>
    </header>
  );
}
