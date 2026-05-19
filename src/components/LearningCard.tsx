import { useState } from 'react';
import { Heart, Bookmark, Eye, User, MessageCircle, Share2 } from 'lucide-react';
import { motion } from 'motion/react';
import { LearningWork, LearningTutorial, KnowledgeArticle } from '../types';

interface WorkCardProps {
  work: LearningWork;
  onSelect: (work: LearningWork) => void;
  onLike: (workId: string) => void;
  onCollect: (workId: string) => void;
}

export function WorkCard({ work, onSelect, onLike, onCollect }: WorkCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -8, transition: { duration: 0.2 } }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onClick={() => onSelect(work)}
      className="group cursor-pointer bg-surface-container-low rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300"
    >
      {/* 图片 */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={work.image_url}
          alt={work.title}
          className={`w-full h-full object-cover transition-transform duration-500 ${isHovered ? 'scale-110' : 'scale-100'}`}
        />
        
        {/* 悬浮层 */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovered ? 1 : 0 }}
          className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end justify-between p-3"
        >
          <div className="flex items-center gap-2 text-white">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center overflow-hidden">
              {work.author_avatar ? (
                <img src={work.author_avatar} alt={work.author_nickname} className="w-full h-full object-cover" />
              ) : (
                <User className="w-4 h-4" />
              )}
            </div>
            <span className="text-sm font-medium truncate max-w-[100px]">{work.author_nickname}</span>
          </div>
        </motion.div>
      </div>
      
      {/* 信息 */}
      <div className="p-4">
        <h3 className="text-lg font-headline text-primary mb-2 truncate group-hover:text-primary-container transition-colors">
          {work.title}
        </h3>
        
        <div className="flex flex-wrap gap-1 mb-3">
          {work.tags.slice(0, 3).map((tag, idx) => (
            <span key={idx} className="text-[10px] px-2 py-0.5 bg-surface-container rounded-full text-primary/70">
              {tag}
            </span>
          ))}
        </div>
        
        <div className="flex items-center justify-between text-primary/50">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-xs">
              <Eye className="w-3 h-3" />
              {work.views_count}
            </span>
            <span className="flex items-center gap-1 text-xs">
              <Heart className="w-3 h-3" />
              {work.likes_count}
            </span>
          </div>
          <div className="flex gap-1">
            <button
              onClick={(e) => { e.stopPropagation(); onLike(work.id); }}
              className={`p-1.5 rounded-full transition-colors hover:bg-primary/10 ${work.is_liked ? 'text-error' : ''}`}
            >
              <Heart className={`w-4 h-4 ${work.is_liked ? 'fill-current' : ''}`} />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onCollect(work.id); }}
              className={`p-1.5 rounded-full transition-colors hover:bg-primary/10 ${work.is_collected ? 'text-primary' : ''}`}
            >
              <Bookmark className={`w-4 h-4 ${work.is_collected ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

interface TutorialCardProps {
  tutorial: LearningTutorial;
  onSelect: (tutorial: LearningTutorial) => void;
  onLike: (tutorialId: string) => void;
}

export function TutorialCard({ tutorial, onSelect, onLike }: TutorialCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onClick={() => onSelect(tutorial)}
      className="group cursor-pointer bg-surface-container-low rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all"
    >
      <div className="relative aspect-video">
        <img
          src={tutorial.cover_image || tutorial.steps[0]?.image_url || ''}
          alt={tutorial.title}
          className={`w-full h-full object-cover transition-transform duration-500 ${isHovered ? 'scale-105' : ''}`}
        />
        <div className="absolute top-3 left-3 px-2 py-1 bg-primary/90 text-white text-xs rounded">
          教程
        </div>
        <div className="absolute bottom-3 right-3 px-2 py-1 bg-black/50 text-white text-xs rounded flex items-center gap-1">
          <Eye className="w-3 h-3" />
          {tutorial.views_count}
        </div>
      </div>
      
      <div className="p-4">
        <h3 className="text-base font-headline text-primary mb-2 line-clamp-2 group-hover:text-primary-container">
          {tutorial.title}
        </h3>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-surface-container overflow-hidden">
              {tutorial.author_avatar ? (
                <img src={tutorial.author_avatar} alt="" className="w-full h-full object-cover" />
              ) : (
                <User className="w-3 h-3 text-primary/50" />
              )}
            </div>
            <span className="text-xs text-primary/60">{tutorial.author_nickname}</span>
          </div>
          <div className="flex items-center gap-1 text-primary/50">
            <Heart className={`w-4 h-4 ${tutorial.is_liked ? 'fill-current text-error' : ''}`} />
            <span className="text-xs">{tutorial.likes_count}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

interface KnowledgeCardProps {
  article: KnowledgeArticle;
  onSelect: (article: KnowledgeArticle) => void;
  variant?: 'large' | 'small';
}

export function KnowledgeCard({ article, onSelect, variant = 'small' }: KnowledgeCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  if (variant === 'large') {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        whileHover={{ scale: 1.01 }}
        onHoverStart={() => setIsHovered(true)}
        onHoverEnd={() => setIsHovered(false)}
        onClick={() => onSelect(article)}
        className="cursor-pointer bg-surface-container-low rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all"
      >
        <div className="flex">
          <div className="w-1/3 aspect-video">
            <img
              src={article.cover_image || ''}
              alt={article.title}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex-1 p-4">
            <span className="text-xs text-primary/50 bg-primary/5 px-2 py-1 rounded">{article.category}</span>
            <h3 className="text-lg font-headline text-primary mt-2 mb-1 line-clamp-1">{article.title}</h3>
            <p className="text-sm text-primary/60 line-clamp-2">{article.summary}</p>
            <div className="flex items-center gap-2 mt-3">
              <Eye className="w-3 h-3 text-primary/50" />
              <span className="text-xs text-primary/50">{article.views_count} 阅读</span>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ x: 4 }}
      onClick={() => onSelect(article)}
      className="cursor-pointer flex items-center gap-3 py-3 border-b border-primary/5 last:border-0"
    >
      <div className="w-16 h-16 rounded-lg bg-surface-container overflow-hidden flex-shrink-0">
        {article.cover_image && (
          <img src={article.cover_image} alt="" className="w-full h-full object-cover" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-medium text-primary truncate">{article.title}</h4>
        <p className="text-xs text-primary/50 truncate">{article.category}</p>
      </div>
    </motion.div>
  );
}