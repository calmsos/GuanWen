import { useState, useEffect, useCallback } from 'react';
import { 
  X, ChevronLeft, ChevronRight, Heart, Share2, 
  Download, Wand2, BookOpen, ZoomIn, ZoomOut,
  Layers, MapPin, History,  Award, Scissors, Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { TraditionalPattern } from '../types';

interface PatternModalProps {
  pattern: TraditionalPattern | null;
  patterns: TraditionalPattern[];
  onClose: () => void;
  onNavigate: (pattern: TraditionalPattern) => void;
  onRelated: (type: 'editor' | 'learn') => void;
}

export default function PatternModal({ pattern, patterns, onClose, onNavigate, onRelated }: PatternModalProps) {
  const [showLineArt, setShowLineArt] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [activeTab, setActiveTab] = useState<'info' | 'origin' | 'meaning' | 'features'>('info');

  const currentIndex = pattern ? patterns.findIndex(p => p.id === pattern.id) : -1;

  const goToPrev = useCallback(() => {
    if (currentIndex > 0) {
      onNavigate(patterns[currentIndex - 1]);
    }
  }, [currentIndex, patterns, onNavigate]);

  const goToNext = useCallback(() => {
    if (currentIndex < patterns.length - 1) {
      onNavigate(patterns[currentIndex + 1]);
    }
  }, [currentIndex, patterns, onNavigate]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') goToPrev();
      if (e.key === 'ArrowRight') goToNext();
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goToPrev, goToNext, onClose]);

  useEffect(() => {
    setShowLineArt(false);
    setZoom(1);
    setActiveTab('info');
  }, [pattern?.id]);

  if (!pattern) return null;

  const relatedPatterns = patterns
    .filter(p => p.category === pattern.category && p.id !== pattern.id)
    .slice(0, 4);

  const tabs = [
    { key: 'info', label: '基础信息', icon: Layers },
    { key: 'origin', label: '起源', icon: History },
    { key: 'meaning', label: '寓意', icon: Sparkles },
    { key: 'features', label: '艺术特色', icon: Award },
  ] as const;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 md:p-8"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-6xl max-h-full bg-surface rounded-2xl overflow-hidden flex flex-col md:flex-row shadow-2xl"
        >
          {/* 左侧图片区域 */}
          <div className="w-full md:w-1/2 bg-surface-dim relative flex items-center justify-center overflow-hidden">
            {/* 关闭按钮 */}
            <button
              onClick={onClose}
              className="absolute top-4 left-4 z-10 w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/40 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* 切换按钮 */}
            {currentIndex > 0 && (
              <button
                onClick={goToPrev}
                className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/40 transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}
            {currentIndex < patterns.length - 1 && (
              <button
                onClick={goToNext}
                className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/40 transition-colors"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}

            {/* 图片展示 */}
            <div 
              className="relative w-full h-full flex items-center justify-center overflow-auto"
              onWheel={(e) => {
                if (e.ctrlKey) {
                  e.preventDefault();
                  setZoom(z => Math.max(0.5, Math.min(3, z - e.deltaY * 0.001)));
                }
              }}
            >
              <motion.img
                src={showLineArt && pattern.line_art_url ? pattern.line_art_url : pattern.image_url}
                alt={pattern.title}
                animate={{ scale: zoom }}
                transition={{ duration: 0.2 }}
                className="max-w-full max-h-full object-contain"
                style={{ 
                  transform: `scale(${zoom})`,
                  transformOrigin: 'center'
                }}
              />
            </div>

            {/* 缩放控制 */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full p-1">
              <button
                onClick={() => setZoom(z => Math.max(0.5, z - 0.25))}
                className="w-8 h-8 rounded-full flex items-center justify-center text-white hover:bg-white/30"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-white text-sm w-12 text-center">{Math.round(zoom * 100)}%</span>
              <button
                onClick={() => setZoom(z => Math.min(3, z + 0.25))}
                className="w-8 h-8 rounded-full flex items-center justify-center text-white hover:bg-white/30"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            {/* 线稿切换 */}
            {pattern.line_art_url && (
              <button
                onClick={() => setShowLineArt(!showLineArt)}
                className="absolute top-4 right-4 z-10 px-4 py-2 rounded-full bg-white/20 backdrop-blur-sm text-white text-sm hover:bg-white/40 transition-colors"
              >
                {showLineArt ? '彩色版' : '线稿版'}
              </button>
            )}
          </div>

          {/* 右侧信息区域 */}
          <div className="w-full md:w-1/2 flex flex-col max-h-[60vh] md:max-h-full">
            {/* 头部 */}
            <div className="p-6 border-b border-primary/10">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-2xl md:text-3xl font-headline text-primary mb-2">
                    {pattern.title}
                  </h2>
                  <div className="flex items-center gap-3 text-sm text-primary/60">
                    <span className="flex items-center gap-1">
                      <History className="w-4 h-4" />
                      {pattern.dynasty}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {pattern.location}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-primary hover:bg-primary/10 transition-colors">
                    <Heart className="w-5 h-5" />
                  </button>
                  <button className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-primary hover:bg-primary/10 transition-colors">
                    <Share2 className="w-5 h-5" />
                  </button>
                  <button className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-primary hover:bg-primary/10 transition-colors">
                    <Download className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* 标签页 */}
            <div className="flex border-b border-primary/10">
              {tabs.map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key as typeof activeTab)}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm transition-colors ${
                    activeTab === tab.key
                      ? 'text-primary border-b-2 border-primary'
                      : 'text-primary/60 hover:text-primary'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  <span className="hidden md:inline">{tab.label}</span>
                </button>
              ))}
            </div>

            {/* 内容区域 */}
            <div className="flex-1 overflow-y-auto p-6">
              {activeTab === 'info' && (
                <div className="space-y-6">
                  <div>
                    <h4 className="text-xs font-bold text-primary/40 uppercase tracking-wider mb-2">描述</h4>
                    <p className="text-primary leading-relaxed">{pattern.description}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-xs font-bold text-primary/40 uppercase tracking-wider mb-1">工艺</h4>
                      <p className="text-primary">{pattern.technique}</p>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-primary/40 uppercase tracking-wider mb-1">布局</h4>
                      <p className="text-primary">{pattern.layout}</p>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-primary/40 uppercase tracking-wider mb-2">色彩</h4>
                    <div className="flex gap-2">
                      {pattern.colors.map((color, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <div
                            className="w-8 h-8 rounded-full border border-primary/20"
                            style={{ backgroundColor: color.hex }}
                          />
                          <span className="text-sm text-primary">{color.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-primary/40 uppercase tracking-wider mb-2">材质</h4>
                    <div className="flex flex-wrap gap-2">
                      {pattern.materials.map((material, idx) => (
                        <span key={idx} className="px-3 py-1 bg-surface-container rounded-full text-sm text-primary">
                          {material}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'origin' && (
                <div>
                  <h4 className="text-xs font-bold text-primary/40 uppercase tracking-wider mb-2">起源</h4>
                  <p className="text-primary leading-relaxed mb-6">{pattern.origin}</p>
                  <h4 className="text-xs font-bold text-primary/40 uppercase tracking-wider mb-2">历史背景</h4>
                  <p className="text-primary leading-relaxed">{pattern.history}</p>
                </div>
              )}

              {activeTab === 'meaning' && (
                <div>
                  <h4 className="text-xs font-bold text-primary/40 uppercase tracking-wider mb-2">寓意</h4>
                  <p className="text-primary leading-relaxed mb-6">{pattern.meaning}</p>
                  <h4 className="text-xs font-bold text-primary/40 uppercase tracking-wider mb-2">应用场景</h4>
                  <p className="text-primary leading-relaxed">{pattern.application}</p>
                </div>
              )}

              {activeTab === 'features' && (
                <div>
                  <h4 className="text-xs font-bold text-primary/40 uppercase tracking-wider mb-2">艺术特色</h4>
                  <p className="text-primary leading-relaxed">{pattern.art_features}</p>
                </div>
              )}
            </div>

            {/* 底部操作 */}
            <div className="p-4 border-t border-primary/10 flex gap-3">
              <button
                onClick={() => onRelated('editor')}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-primary text-on-primary rounded-xl font-medium hover:bg-primary/90 transition-colors"
              >
                <Wand2 className="w-5 h-5" />
                <span>创作衍生</span>
              </button>
              <button
                onClick={() => onRelated('learn')}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-surface-container text-primary rounded-xl font-medium hover:bg-primary/10 transition-colors"
              >
                <BookOpen className="w-5 h-5" />
                <span>深入学习</span>
              </button>
            </div>
          </div>
        </motion.div>

        {/* 关联推荐 */}
        {relatedPatterns.length > 0 && (
          <div className="absolute bottom-0 left-0 right-0 md:left-auto md:w-1/2 md:translate-y-1/2 bg-surface/95 backdrop-blur-sm p-4 border-t md:border-t-0 md:border-l border-primary/10">
            <h4 className="text-xs font-bold text-primary/40 uppercase tracking-wider mb-3">同题材推荐</h4>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {relatedPatterns.map(related => (
                <button
                  key={related.id}
                  onClick={() => onNavigate(related)}
                  className="flex-shrink-0 w-20 group"
                >
                  <div className="w-20 h-20 rounded-lg overflow-hidden bg-surface-container mb-1">
                    <img
                      src={related.image_url}
                      alt={related.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                    />
                  </div>
                  <span className="text-xs text-primary truncate block">{related.title}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}