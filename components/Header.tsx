
import React from 'react';
import { Link } from 'react-router-dom';
import type { User } from '../types';
import { useTheme } from '../contexts/ThemeContext';
import { SunIcon, MoonIcon } from './Icons';

interface HeaderProps {
  user: User;
}

const Header: React.FC<HeaderProps> = ({ user }) => {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-30 flex items-center justify-end h-16 px-4 sm:px-6 lg:px-8 bg-slate-50/50 dark:bg-slate-900/50 backdrop-blur-lg border-b border-slate-200 dark:border-slate-800">
      <div className="flex items-center gap-4">
        <button
          onClick={toggleTheme}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700/50 hover:text-slate-900 dark:hover:text-white transition-colors"
          aria-label="Toggle theme"
        >
          {theme === 'light' ? (
            <MoonIcon className="h-5 w-5" />
          ) : (
            <SunIcon className="h-5 w-5" />
          )}
        </button>
        <Link to="/profile" className="flex items-center space-x-3 group">
          <img className="h-9 w-9 rounded-full object-cover" src={user.avatar_url} alt={user.name} />
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-white transition-colors">{user.name}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{user.student_id}</p>
          </div>
        </Link>
      </div>
    </header>
  );
};

export default Header;