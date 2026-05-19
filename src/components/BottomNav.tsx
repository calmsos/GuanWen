import { LayoutGrid, Wand2, BookOpen, User } from 'lucide-react';
import { ViewState } from '../types';

interface BottomNavProps {
  currentView: ViewState;
  onViewChange: (view: ViewState) => void;
}

export default function BottomNav({ currentView, onViewChange }: BottomNavProps) {
  const navItems = [
    { id: 'home', label: '纹样', icon: LayoutGrid },
    { id: 'editor', label: '编辑', icon: Wand2 },
    { id: 'learn', label: '学习', icon: BookOpen },
    { id: 'profile', label: '我的', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 w-full flex justify-around items-center px-4 pb-6 pt-2 bg-background/70 backdrop-blur-xl border-t border-primary/10 z-50">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = currentView === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onViewChange(item.id as ViewState)}
            className={`flex flex-col items-center justify-center rounded-xl px-4 py-1 transition-all duration-300 active:scale-90 ${
              isActive ? 'bg-primary-container text-background' : 'text-primary/60 hover:bg-primary/10'
            }`}
          >
            <Icon className="w-6 h-6" />
            <span className="font-sans text-[10px] font-medium tracking-tighter mt-1">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
