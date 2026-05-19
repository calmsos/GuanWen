import { useState, useEffect, useCallback } from 'react';
import { ArrowRight, ChevronRight, Theater, Cloud, Flower2, Star, Scissors, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { CATEGORIES } from '../constants';
import { TraditionalPattern, FilterOptions } from '../types';
import { supabase, fetchPatterns, toggleFavorite, getCurrentUser } from '../lib/supabase';
import PatternCard from './PatternCard';
import FilterPanel from './FilterPanel';
import PatternModal from './PatternModal';

const ICON_MAP: Record<string, any> = {
  Theater,
  Cloud,
  Flower2,
  Star,
  Scissors,
};

interface HomeProps {
  onSelectPattern: (pattern: any) => void;
}

const defaultFilters: FilterOptions = {
  category: [],
  dynasty: [],
  technique: [],
  colors: [],
  layout: [],
  search: ''
};

export default function Home({ onSelectPattern }: HomeProps) {
  const [patterns, setPatterns] = useState<TraditionalPattern[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<FilterOptions>(defaultFilters);
  const [filterExpanded, setFilterExpanded] = useState(false);
  const [selectedPattern, setSelectedPattern] = useState<TraditionalPattern | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    loadPatterns();
    checkUser();
  }, [filters]);

  const checkUser = async () => {
    const user = await getCurrentUser();
    setCurrentUser(user);
  };

  const loadPatterns = async () => {
    setLoading(true);
    try {
      let data = await fetchPatterns({ limit: 50 });
      
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        data = data.filter(p => 
          p.title.toLowerCase().includes(searchLower) ||
          p.description?.toLowerCase().includes(searchLower)
        );
      }
      
      if (filters.category.length > 0) {
        data = data.filter(p => filters.category.includes(p.category));
      }
      
      if (filters.dynasty.length > 0) {
        data = data.filter(p => filters.dynasty.includes(p.dynasty));
      }
      
      if (filters.technique.length > 0) {
        data = data.filter(p => filters.technique.includes(p.technique));
      }
      
      setPatterns(data);
    } catch (error) {
      console.error('Error loading patterns:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryClick = (categoryId: string) => {
    const newFilters = { ...filters, category: [categoryId] };
    setFilters(newFilters);
    loadPatterns();
  };

  const handleFavorite = async (patternId: string) => {
    if (!currentUser) return;
    await toggleFavorite(patternId, currentUser.id);
    setPatterns(patterns.map(p => 
      p.id === patternId ? { ...p, is_collection: !p.is_collection } : p
    ));
  };

  const handlePatternSelect = (pattern: TraditionalPattern) => {
    setSelectedPattern(pattern);
  };

  const handleModalClose = () => {
    setSelectedPattern(null);
  };

  const handleModalNavigate = (pattern: TraditionalPattern) => {
    setSelectedPattern(pattern);
  };

  const handleRelated = (type: 'editor' | 'learn') => {
    setSelectedPattern(null);
  };

  const dailyPattern = patterns[0];

  return (
    <main className="pt-20 pb-32 max-w-7xl mx-auto px-4 md:px-12">
      {/* Filter Panel */}
      <FilterPanel
        filters={filters}
        onChange={setFilters}
        expanded={filterExpanded}
        onToggle={() => setFilterExpanded(!filterExpanded)}
      />

      {/* Hero: Daily Pattern */}
      {dailyPattern && (
        <section className="mt-8 mb-16 relative group">
          <div className="absolute inset-0 grain-texture z-10"></div>
          <div className="flex flex-col md:flex-row-reverse gap-12 items-center">
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="w-full md:w-3/5 overflow-hidden rounded-xl shadow-2xl bg-surface-container"
            >
              <img
                src={dailyPattern.image_url}
                alt={dailyPattern.title}
                referrerPolicy="no-referrer"
                className="w-full h-[400px] md:h-[600px] object-cover transition-transform duration-700 group-hover:scale-105 cursor-pointer"
                onClick={() => handlePatternSelect(dailyPattern)}
              />
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="w-full md:w-2/5 flex flex-col items-start space-y-6"
            >
              <div className="flex items-center gap-3">
                <span className="w-12 h-[2px] bg-primary"></span>
                <span className="text-primary font-bold tracking-widest text-sm uppercase">每日一纹</span>
              </div>
              <h2 className="text-4xl md:text-6xl font-headline text-primary-container leading-tight">{dailyPattern.title}</h2>
              <p className="text-on-surface-variant leading-relaxed text-lg max-w-md">
                {dailyPattern.description}
              </p>
              <button 
                onClick={() => handlePatternSelect(dailyPattern)}
                className="px-8 py-3 bg-primary text-on-primary rounded-lg hover:bg-primary-container transition-all active:scale-95 flex items-center gap-2"
              >
                <span>深入探索</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          </div>
        </section>
      )}

      {/* Category Grid */}
      <section className="mb-20">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {CATEGORIES.map((cat, idx) => {
            const Icon = ICON_MAP[cat.icon];
            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleCategoryClick(cat.id)}
                className={`flex flex-col items-center justify-center p-8 bg-surface-container-low rounded-xl hover:bg-surface-container-highest transition-colors cursor-pointer group ${cat.id === 'papercut' ? 'col-span-2 md:col-span-1' : ''}`}
              >
                <Icon className="w-10 h-10 text-primary mb-4 group-hover:scale-110 transition-transform" />
                <span className="font-bold tracking-widest text-primary-container">{cat.name}</span>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Pattern Grid */}
      <section>
        <div className="flex justify-between items-end mb-8">
          <div>
            <h3 className="text-3xl font-headline text-primary-container">纹样库</h3>
            <p className="text-on-surface-variant mt-2">探索传统纹样的之美</p>
          </div>
          <button 
            onClick={() => setFilterExpanded(!filterExpanded)}
            className="text-secondary font-bold flex items-center gap-1 hover:underline"
          >
            {filterExpanded ? '收起筛选' : '筛选'} <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        ) : patterns.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {patterns.map((pattern, idx) => (
              <motion.div
                key={pattern.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <PatternCard
                  pattern={pattern}
                  onSelect={handlePatternSelect}
                  onFavorite={handleFavorite}
                  lazy={idx > 8}
                />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-primary/60">
            <p>暂无纹样数据</p>
          </div>
        )}
      </section>

      {/* Pattern Modal */}
      <PatternModal
        pattern={selectedPattern}
        patterns={patterns}
        onClose={handleModalClose}
        onNavigate={handleModalNavigate}
        onRelated={handleRelated}
      />
    </main>
  );
}