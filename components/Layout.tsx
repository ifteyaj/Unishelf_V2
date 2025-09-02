
import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import type { User } from '../types';
import { HomeIcon, LibraryIcon, ProfileIcon, UnishelfLogo, ChevronLeftIcon } from './Icons';
import Header from './Header';

interface LayoutProps {
  children: React.ReactNode;
  user: User;
}

interface SidebarProps {
  isExpanded: boolean;
  toggle: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isExpanded, toggle }) => {
  const location = useLocation();

  const navItems = [
    { path: '/', icon: HomeIcon, label: 'Home' },
    { path: '/library', icon: LibraryIcon, label: 'My Library' },
    { path: '/profile', icon: ProfileIcon, label: 'Profile' },
  ];

  return (
    <aside className={`fixed left-0 top-0 z-40 h-screen bg-white/80 dark:bg-slate-950/70 backdrop-blur-lg border-r border-slate-200 dark:border-slate-800 flex flex-col transition-all duration-300 ${isExpanded ? 'w-64' : 'w-20'}`}>
      <div className={`flex items-center h-16 border-b border-slate-200 dark:border-slate-800 ${isExpanded ? 'px-6' : 'px-0 justify-center'}`}>
          <div className="flex items-center gap-3 text-indigo-500">
              <UnishelfLogo />
              <span className={`font-bold text-xl text-slate-900 dark:text-white whitespace-nowrap transition-opacity duration-200 ${!isExpanded && 'opacity-0 w-0 h-0 overflow-hidden'}`}>UniShelf</span>
          </div>
      </div>
      
      <nav className="flex-grow flex flex-col px-3 py-4 space-y-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`flex items-center p-3 rounded-lg transition-all duration-200 ${isActive ? 'bg-indigo-600 text-white' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white'} ${!isExpanded && 'justify-center'}`}
              title={item.label}
            >
              <item.icon className="h-6 w-6 flex-shrink-0" />
              <span className={`ml-4 font-medium whitespace-nowrap transition-opacity duration-200 ${!isExpanded && 'opacity-0 w-0 h-0 overflow-hidden'}`}>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
      
      <div className="p-3 border-t border-slate-200 dark:border-slate-800">
        <button 
          onClick={toggle} 
          title={isExpanded ? 'Collapse menu' : 'Expand menu'}
          className={`w-full flex items-center p-3 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white transition-colors ${!isExpanded && 'justify-center'}`}
        >
          <ChevronLeftIcon className={`h-6 w-6 flex-shrink-0 transition-transform duration-300 ${!isExpanded && 'rotate-180'}`} />
          <span className={`ml-4 font-medium whitespace-nowrap transition-opacity duration-200 ${!isExpanded && 'opacity-0 w-0 h-0 overflow-hidden'}`}>Collapse</span>
        </button>
      </div>
    </aside>
  );
};


const Layout: React.FC<LayoutProps> = ({ children, user }) => {
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);

  const toggleSidebar = () => {
    setIsSidebarExpanded(prev => !prev);
  }

  return (
    <div className="min-h-screen">
      <Sidebar isExpanded={isSidebarExpanded} toggle={toggleSidebar} />
      <div className={`transition-all duration-300 ${isSidebarExpanded ? 'ml-64' : 'ml-20'}`}>
        <Header user={user} />
        <main className="p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;