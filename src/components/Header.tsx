import { Menu, Bookmark } from 'lucide-react';

export default function Header() {
  return (
    <header className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md shadow-[0_12px_32px_rgba(0,0,0,0.04)]">
      <div className="flex justify-between items-center px-6 py-4 w-full max-w-7xl mx-auto">
        <div className="flex items-center gap-4">
          <Menu className="text-primary cursor-pointer w-6 h-6" />
          <svg width="36" height="28" viewBox="0 0 120 90" fill="none" className="text-primary">
            <path d="M30 60Q15 45 30 30Q38 15 52 22Q60 8 75 15Q90 8 98 22Q112 18 112 34Q112 45 102 52Q108 64 98 72Q86 80 75 72Q64 80 52 72Q40 76 30 60Z"
              fill="currentColor" opacity="0.12" />
            <path d="M38 56Q27 45 38 36Q44 26 54 31Q59 22 68 28Q78 24 84 34Q94 32 95 42Q95 50 87 54Q91 62 84 66Q76 72 70 66Q62 72 54 66Q46 68 38 56Z"
              fill="currentColor" opacity="0.08" />
            <path d="M52 48Q46 42 52 38Q56 33 60 36Q62 32 66 36Q72 34 74 40Q78 39 79 44Q79 48 75 50Q78 54 75 56Q72 58 70 56Q66 58 64 56Q60 58 58 56Q54 56 52 48Z"
              fill="currentColor" opacity="0.06" />
          </svg>
        </div>
        <div className="flex items-center gap-4">
          <Bookmark className="text-primary cursor-pointer w-6 h-6" />
        </div>
      </div>
    </header>
  );
}
