import React from 'react';
import { AppView } from '../types';

interface HeaderProps {
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  onGoToLibrary: () => void;
  onSaveStory: () => void;
}

const NavButton: React.FC<{
    isActive: boolean;
    onClick: () => void;
    children: React.ReactNode;
}> = ({ isActive, onClick, children }) => {
    return (
        <button
            onClick={onClick}
            className={`px-6 py-2.5 text-sm font-medium rounded-full transition-all duration-300 shadow-sm ${
                isActive
                    ? 'bg-elegant-700 text-elegant-50 shadow-md'
                    : 'bg-elegant-200 text-elegant-800 hover:bg-elegant-300 hover:shadow-md'
            }`}
        >
            {children}
        </button>
    );
};

const Header: React.FC<HeaderProps> = ({ activeView, setActiveView, onGoToLibrary, onSaveStory }) => {
  return (
    <header className="bg-elegant-50 shadow-lg border-b border-elegant-300">
      <nav className="container mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
        <div className="flex items-center">
          <span className="text-3xl mr-3">🪶</span>
          <h1 className="text-xl font-bold text-elegant-900">Storyboard AI</h1>
        </div>
        <div className="flex items-center space-x-3">
            <NavButton isActive={activeView === 'storyboard'} onClick={() => setActiveView('storyboard')}>
                Storyboard
            </NavButton>
            <NavButton isActive={activeView === 'video'} onClick={() => setActiveView('video')}>
                Video Generator
            </NavButton>
            <button
                onClick={onSaveStory}
                className="px-6 py-2.5 text-sm font-medium rounded-full transition-all duration-300 shadow-sm bg-elegant-200 text-elegant-800 hover:bg-elegant-300 hover:shadow-md"
                title="Save story to desktop"
             >
                Save Story
            </button>
             <button
                onClick={onGoToLibrary}
                className="px-6 py-2.5 text-sm font-medium rounded-full transition-all duration-300 shadow-sm bg-elegant-200 text-elegant-800 hover:bg-elegant-300 hover:shadow-md"
                title="Go back to your stories"
             >
                My Stories
            </button>
        </div>
      </nav>
    </header>
  );
};

export default Header;
