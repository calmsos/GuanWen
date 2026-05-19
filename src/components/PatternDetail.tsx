import { ArrowLeft, Heart, History, MapPin, ZoomIn, Shapes, Ruler, Wind, LayoutGrid } from 'lucide-react';
import { motion } from 'motion/react';
import { Pattern } from '../types';

interface PatternDetailProps {
  pattern: Pattern;
  onBack: () => void;
}

export default function PatternDetail({ pattern, onBack }: PatternDetailProps) {
  return (
    <main className="pt-20 pb-32 max-w-screen-xl mx-auto px-4 md:px-12 lg:px-24">
      <button 
        onClick={onBack}
        className="mb-6 flex items-center gap-2 text-primary hover:opacity-80 transition-opacity"
      >
        <ArrowLeft className="w-5 h-5" />
        <span className="font-bold">返回</span>
      </button>

      {/* Hero: Visual Display */}
      <section className="relative group">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-surface-container-low rounded-xl overflow-hidden aspect-[4/5] md:aspect-video flex items-center justify-center relative shadow-xl"
        >
          <img
            src={pattern.imageUrl}
            alt={pattern.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-6 right-6 flex items-center gap-2 bg-surface/70 backdrop-blur-md px-4 py-2 rounded-full text-primary shadow-sm border border-outline-variant/10">
            <ZoomIn className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-widest">Detail View</span>
          </div>
        </motion.div>
      </section>

      {/* Title & Basic Info */}
      <section className="mt-12 flex flex-col md:flex-row md:items-end md:justify-between gap-6 border-b border-outline-variant/15 pb-10">
        <div>
          <span className="text-secondary font-bold tracking-widest uppercase text-xs mb-2 block">Heritage Pattern ID: #{pattern.id}</span>
          <h2 className="text-5xl md:text-7xl font-headline text-primary tracking-tight leading-tight">{pattern.title}</h2>
          <div className="flex gap-4 mt-6">
            <div className="flex items-center gap-2 px-3 py-1 bg-primary/5 rounded-lg">
              <History className="w-4 h-4 text-primary" />
              <span className="text-on-surface-variant text-sm">{pattern.dynasty}</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-primary/5 rounded-lg">
              <MapPin className="w-4 h-4 text-primary" />
              <span className="text-on-surface-variant text-sm">{pattern.location}</span>
            </div>
          </div>
        </div>
        <div className="flex gap-4">
          <button className="flex items-center justify-center bg-tertiary text-on-tertiary px-6 py-3 rounded-xl shadow-lg hover:bg-tertiary-container transition-all active:scale-95">
            <Heart className="w-5 h-5 mr-2 fill-current" />
            <span className="font-bold">收藏</span>
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mt-12">
        {/* Cultural Encyclopedia */}
        <div className="lg:col-span-7 space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
          >
            <h3 className="text-xl font-headline text-primary mb-4 flex items-center gap-2">
              <span className="w-8 h-[2px] bg-primary"></span> 纹样寓意
            </h3>
            <p className="text-on-surface-variant leading-relaxed text-lg font-body first-letter:text-4xl first-letter:font-headline first-letter:text-primary first-letter:mr-2">
              {pattern.description}
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h3 className="text-xl font-headline text-primary mb-4 flex items-center gap-2">
              <span className="w-8 h-[2px] bg-primary"></span> 历史背景
            </h3>
            <p className="text-on-surface-variant leading-relaxed text-lg font-body">
              {pattern.history}
            </p>
          </motion.div>
        </div>

        {/* Structure Decomposition */}
        <div className="lg:col-span-5">
          <div className="bg-surface-container-high rounded-3xl p-8 relative overflow-hidden h-full flex flex-col items-center justify-center text-center">
            <div className="relative z-10">
              <div className="w-24 h-24 bg-secondary-container text-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl active:scale-90 transition-transform cursor-pointer group">
                <Shapes className="w-10 h-10 group-hover:rotate-180 transition-transform duration-500" />
              </div>
              <h4 className="text-2xl font-headline text-primary mb-2">纹样结构拆解</h4>
              <p className="text-sm text-on-surface-variant mb-8 px-8">点击激活动态视角，探索笔触间的几何构成与对称美学逻辑</p>
              <div className="flex flex-col gap-3 text-left max-w-xs mx-auto">
                <div className="flex items-center gap-4 group">
                  <span className="w-2 h-2 rounded-full bg-secondary"></span>
                  <span className="text-sm font-body text-on-surface-variant border-b border-secondary/20 pb-1 w-full flex justify-between">
                    核心骨干线条 <Ruler className="w-3 h-3" />
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="w-2 h-2 rounded-full bg-secondary"></span>
                  <span className="text-sm font-body text-on-surface-variant border-b border-secondary/20 pb-1 w-full flex justify-between">
                    对称平衡布局 <LayoutGrid className="w-3 h-3" />
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="w-2 h-2 rounded-full bg-secondary"></span>
                  <span className="text-sm font-body text-on-surface-variant border-b border-secondary/20 pb-1 w-full flex justify-between">
                    辅助云纹流向 <Wind className="w-3 h-3" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
