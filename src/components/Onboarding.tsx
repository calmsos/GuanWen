import { useState, useRef, TouchEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight } from 'lucide-react';

interface OnboardingProps {
  onComplete: () => void;
  onSkip: () => void;
}

const PAGES = [
  {
    title: '探索传统纹样',
    subtitle: '走进纹样世界',
    desc: '浏览千年纹样宝库，从敦煌藻井到民间剪纸，\n感受每一道线条背后的文化故事。',
    icon: (
      <svg width="200" height="160" viewBox="0 0 200 160" fill="none" className="text-primary">
        <circle cx="100" cy="80" r="60" stroke="currentColor" strokeWidth="1" opacity="0.12" />
        <circle cx="100" cy="80" r="45" stroke="currentColor" strokeWidth="1" opacity="0.12" />
        <circle cx="100" cy="80" r="30" stroke="currentColor" strokeWidth="1" opacity="0.12" />
        <path d="M100 35 Q115 50 100 65 Q85 50 100 35Z" fill="currentColor" opacity="0.2" />
        <path d="M100 95 Q115 110 100 125 Q85 110 100 95Z" fill="currentColor" opacity="0.2" />
        <path d="M35 80 Q50 65 65 80 Q50 95 35 80Z" fill="currentColor" opacity="0.2" />
        <path d="M135 80 Q150 65 165 80 Q150 95 135 80Z" fill="currentColor" opacity="0.2" />
        <path d="M75 45 Q55 30 65 20 Q80 15 90 30 Q95 20 110 25 Q118 40 100 50 Q90 45 75 45Z" fill="currentColor" opacity="0.08" />
        <path d="M120 110 Q140 125 130 135 Q115 140 105 125 Q100 135 85 130 Q77 115 95 105 Q105 110 120 110Z" fill="currentColor" opacity="0.08" />
      </svg>
    ),
    bgColor: 'from-primary/5 to-transparent',
  },
  {
    title: '创作专属纹样',
    subtitle: '释放你的创意',
    desc: '使用专业编辑工具，结合对称、填充、图层等功能，\n创作属于你自己的传统纹样作品。',
    icon: (
      <svg width="200" height="160" viewBox="0 0 200 160" fill="none" className="text-primary">
        <rect x="50" y="30" width="100" height="100" rx="8" stroke="currentColor" strokeWidth="1.5" opacity="0.15" />
        <circle cx="100" cy="80" r="30" stroke="currentColor" strokeWidth="1" opacity="0.2" />
        <circle cx="100" cy="80" r="18" stroke="currentColor" strokeWidth="1" opacity="0.2" />
        <circle cx="100" cy="80" r="6" fill="currentColor" opacity="0.2" />
        <path d="M50 30 Q75 10 100 30 Q125 50 150 30" stroke="currentColor" strokeWidth="1.5" opacity="0.08" fill="none" />
        <path d="M50 130 Q75 150 100 130 Q125 110 150 130" stroke="currentColor" strokeWidth="1.5" opacity="0.08" fill="none" />
        <line x1="50" y1="80" x2="150" y2="80" stroke="currentColor" strokeWidth="0.5" opacity="0.08" />
        <line x1="100" y1="30" x2="100" y2="130" stroke="currentColor" strokeWidth="0.5" opacity="0.08" />
        <path d="M85 40 Q90 55 100 55 Q110 55 115 40" stroke="currentColor" strokeWidth="1" opacity="0.15" fill="none" />
        <path d="M85 120 Q90 105 100 105 Q110 105 115 120" stroke="currentColor" strokeWidth="1" opacity="0.15" fill="none" />
      </svg>
    ),
    bgColor: 'from-secondary/5 to-transparent',
  },
  {
    title: '分享与学习',
    subtitle: '传承纹样文化',
    desc: '发布你的作品，学习纹样教程，\n与同好交流，让传统美学焕发新生。',
    icon: (
      <svg width="200" height="160" viewBox="0 0 200 160" fill="none" className="text-primary">
        <circle cx="70" cy="55" r="18" stroke="currentColor" strokeWidth="1" opacity="0.2" />
        <circle cx="130" cy="55" r="18" stroke="currentColor" strokeWidth="1" opacity="0.2" />
        <circle cx="70" cy="105" r="18" stroke="currentColor" strokeWidth="1" opacity="0.2" />
        <circle cx="130" cy="105" r="18" stroke="currentColor" strokeWidth="1" opacity="0.2" />
        <path d="M88 60 L112 50" stroke="currentColor" strokeWidth="1" opacity="0.15" />
        <path d="M88 100 L112 110" stroke="currentColor" strokeWidth="1" opacity="0.15" />
        <path d="M70 73 L70 87" stroke="currentColor" strokeWidth="1" opacity="0.15" />
        <path d="M130 73 L130 87" stroke="currentColor" strokeWidth="1" opacity="0.15" />
        <path d="M55 55 Q40 80 55 105" stroke="currentColor" strokeWidth="0.5" opacity="0.08" />
        <path d="M145 55 Q160 80 145 105" stroke="currentColor" strokeWidth="0.5" opacity="0.08" />
        <path d="M100 30 Q90 40 100 50" stroke="currentColor" strokeWidth="0.5" opacity="0.08" />
        <path d="M100 110 Q90 120 100 130" stroke="currentColor" strokeWidth="0.5" opacity="0.08" />
        <circle cx="100" cy="80" r="45" stroke="currentColor" strokeWidth="0.5" opacity="0.08" />
      </svg>
    ),
    bgColor: 'from-primary/5 to-transparent',
  },
];

export default function Onboarding({ onComplete, onSkip }: OnboardingProps) {
  const [page, setPage] = useState(0);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 50) {
      if (diff > 0 && page < PAGES.length - 1) {
        setPage(page + 1);
      } else if (diff < 0 && page > 0) {
        setPage(page - 1);
      }
    }
  };

  const handleNext = () => {
    if (page < PAGES.length - 1) {
      setPage(page + 1);
    } else {
      onComplete();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-background flex flex-col">
      {/* Skip button */}
      <button
        onClick={onSkip}
        className="absolute top-12 right-6 z-10 px-4 py-2 text-sm text-on-surface-variant hover:text-primary transition-colors"
      >
        跳过
      </button>

      {/* Content */}
      <div className="flex-1 flex flex-col justify-center items-center px-8">
        <div
          className="w-full max-w-sm"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={page}
              initial={{ opacity: 0, x: 60 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -60 }}
              transition={{ duration: 0.35, ease: 'easeInOut' }}
              className="flex flex-col items-center"
            >
              {/* Icon Area */}
              <div className={`mb-10 p-6 rounded-3xl bg-gradient-to-b ${PAGES[page].bgColor}`}>
                {PAGES[page].icon}
              </div>

              {/* Title */}
              <h2 className="text-3xl font-headline text-primary text-center mb-2">
                {PAGES[page].title}
              </h2>
              <p className="text-sm text-on-surface-variant tracking-wider mb-2">
                {PAGES[page].subtitle}
              </p>
              <p className="text-sm text-on-surface-variant/70 text-center leading-relaxed whitespace-pre-line">
                {PAGES[page].desc}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom */}
      <div className="px-8 pb-12">
        {/* Dots */}
        <div className="flex justify-center gap-2 mb-8">
          {PAGES.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setPage(idx)}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === page ? 'w-8 bg-primary' : 'w-2 bg-primary/20'
              }`}
            />
          ))}
        </div>

        {/* Action */}
        <div className="flex items-center justify-between">
          {page === PAGES.length - 1 ? (
            <>
              <button onClick={onSkip} className="text-sm text-on-surface-variant hover:text-primary transition-colors">
                跳过
              </button>
              <button
                onClick={onComplete}
                className="px-8 py-3 bg-primary text-on-primary rounded-xl font-medium flex items-center gap-2 hover:bg-primary/90 transition-colors"
              >
                立即开始
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          ) : (
            <div className="w-full flex justify-end">
              <button
                onClick={handleNext}
                className="px-6 py-3 bg-primary text-on-primary rounded-xl font-medium flex items-center gap-2 hover:bg-primary/90 transition-colors"
              >
                下一步
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}