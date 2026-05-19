import { useState } from 'react';
import { Heart,Bookmark } from 'lucide-react';
import { motion } from 'motion/react';
import { TraditionalPattern } from '../types';

interface PatternCardProps {
  pattern: TraditionalPattern;
  onSelect: (pattern: TraditionalPattern) => void;
  onFavorite: (patternId: string) => void;
  lazy?: boolean;
}

export default function PatternCard({ pattern, onSelect, onFavorite, lazy = true }: PatternCardProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -8, transition: { duration: 0.2 } }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onClick={() => onSelect(pattern)}
      className="group cursor-pointer bg-surface-container-low rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300"
    >
      {/* 图片区域 */}
      <div className="relative aspect-[4/3] overflow-hidden bg-surface-container">
        {!isLoaded && lazy && (
          <div className="absolute inset-0 bg-gradient-animate" />
        )}
        <img
          src={pattern.image_url}
          alt={pattern.title}
          loading={lazy ? 'lazy' : 'eager'}
          onLoad={() => setIsLoaded(true)}
          className={`w-full h-full object-cover transition-all duration-500 ${
            isHovered ? 'scale-110' : 'scale-100'
          } ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
        />
        
        {/* 悬浮层 */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovered ? 1 : 0 }}
          className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end justify-between p-3"
        >
          <div className="text-white">
            <span className="text-xs font-bold tracking-wider bg-primary px-2 py-1 rounded">
              {pattern.dynasty}
            </span>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onFavorite(pattern.id);
            }}
            className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center transition-colors hover:bg-white/40"
          >
            <Heart
              className={`w-5 h-5 ${pattern.is_collection ? 'fill-current text-error' : 'text-white'}`}
            />
          </button>
        </motion.div>
        
        {/* 收藏徽章 */}
        {pattern.is_collection && (
          <div className="absolute top-3 right-3">
            <Bookmark className="w-5 h-5 fill-current text-primary" />
          </div>
        )}
      </div>
      
      {/* 信息区域 */}
      <div className="p-4">
        <h3 className="text-lg font-headline text-primary mb-2 truncate group-hover:text-primary-container transition-colors">
          {pattern.title}
        </h3>
        
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-primary/60">{pattern.location}</span>
          <span className="text-xs text-primary/30">•</span>
          <span className="text-xs text-primary/60">{pattern.technique}</span>
        </div>
        
        {/* 标签 */}
        <div className="flex gap-1 mt-3 flex-wrap">
          {pattern.materials.slice(0, 2).map((material, idx) => (
            <span
              key={idx}
              className="text-[10px] px-2 py-0.5 bg-surface-container rounded-full text-primary/70"
            >
              {material}
            </span>
          ))}
          {pattern.materials.length > 2 && (
            <span className="text-[10px] text-primary/50">
              +{pattern.materials.length - 2}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}