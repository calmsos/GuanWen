import { useEffect } from 'react';
import { motion } from 'motion/react';

interface SplashScreenProps {
  onComplete: () => void;
}

export default function SplashScreen({ onComplete }: SplashScreenProps) {
  useEffect(() => {
    const timer = setTimeout(onComplete, 1500);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background">
      {/* 祥云装饰 */}
      <div className="relative mb-8">
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="relative"
        >
          {/* 中心祥云 */}
          <svg width="160" height="120" viewBox="0 0 160 120" fill="none" className="text-primary">
            <path d="M40 80 Q20 60 40 40 Q50 20 70 30 Q80 10 100 20 Q120 10 130 30 Q150 25 150 45 Q150 60 135 70 Q145 85 130 95 Q115 105 100 95 Q85 105 70 95 Q55 100 40 80Z" 
              fill="currentColor" opacity="0.15" />
            <path d="M50 75 Q35 60 50 48 Q58 35 72 42 Q78 30 92 38 Q108 32 115 48 Q130 45 132 58 Q132 68 120 74 Q126 84 115 90 Q102 96 92 88 Q80 96 70 88 Q58 92 50 75Z" 
              fill="currentColor" opacity="0.08" />
          </svg>
          {/* 浮动粒子 */}
          <motion.div
            animate={{ y: [0, -8, 0], opacity: [0.3, 0.8, 0.3] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-primary/10"
          />
          <motion.div
            animate={{ y: [0, -6, 0], opacity: [0.2, 0.6, 0.2] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
            className="absolute -bottom-1 -left-1 w-3 h-3 rounded-full bg-primary/8"
          />
        </motion.div>
      </div>

      {/* 观纹标题 */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="text-center"
      >
        <h1 className="text-5xl font-headline text-primary tracking-[0.15em]">观纹</h1>
        <p className="mt-3 text-sm text-on-surface-variant tracking-[0.3em] uppercase">
          传统纹样数字 Gallery
        </p>
      </motion.div>

      {/* 底部加载 */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="absolute bottom-16"
      >
        <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      </motion.div>
    </div>
  );
}