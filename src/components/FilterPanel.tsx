import { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, X, Search, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { FilterOptions } from '../types';

interface FilterPanelProps {
  filters: FilterOptions;
  onChange: (filters: FilterOptions) => void;
  expanded: boolean;
  onToggle: () => void;
}

const FILTER_CATEGORIES = [
  {
    key: 'category',
    label: '题材',
    options: ['傩面', '敦煌', '陶瓷', '吉祥', '剪纸', '刺绣', '织锦', '漆器', '金银器', '玉器']
  },
  {
    key: 'dynasty',
    label: '朝代',
    options: ['新石器', '商周', '秦汉', '三国两晋', '隋唐', '五代十国', '宋辽金', '元代', '明代', '清代']
  },
  {
    key: 'technique',
    label: '工艺',
    options: ['镂空', '编织', '绘制', '雕刻', '印花', '刺绣', '翻花', '剪刻', '拼接']
  },
  {
    key: 'colors',
    label: '色彩',
    options: ['赤', '黄', '蓝', '绿', '紫', '黑', '白', '金', '银', '彩']
  },
  {
    key: 'layout',
    label: '布局',
    options: ['单独纹样', '平接式', '连续式', '对称式', '放射式', '旋转式', '综合式']
  }
];

export default function FilterPanel({ filters, onChange, expanded, onToggle }: FilterPanelProps) {
  const [localFilters, setLocalFilters] = useState<FilterOptions>(filters);
  const [tempSearch, setTempSearch] = useState(filters.search);

  useEffect(() => {
    setLocalFilters(filters);
    setTempSearch(filters.search);
  }, [filters]);

  const handleOptionToggle = (categoryKey: string, value: string) => {
    const current = localFilters[categoryKey as keyof FilterOptions] as string[];
    const updated = current.includes(value)
      ? current.filter(v => v !== value)
      : [...current, value];
    
    const newFilters = { ...localFilters, [categoryKey]: updated };
    setLocalFilters(newFilters);
    onChange(newFilters);
  };

  const handleSearch = () => {
    onChange({ ...localFilters, search: tempSearch });
  };

  const handleClear = () => {
    const cleared: FilterOptions = {
      category: [],
      dynasty: [],
      technique: [],
      colors: [],
      layout: [],
      search: ''
    };
    setLocalFilters(cleared);
    setTempSearch('');
    onChange(cleared);
  };

  const activeCount = 
    localFilters.category.length +
    localFilters.dynasty.length +
    localFilters.technique.length +
    localFilters.colors.length +
    localFilters.layout.length +
    (localFilters.search ? 1 : 0);

  return (
    <div className="bg-surface/95 backdrop-blur-sm border-b border-primary/10">
      {/* 搜索和展开按钮 */}
      <div className="flex items-center gap-3 p-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/50" />
          <input
            type="text"
            value={tempSearch}
            onChange={(e) => setTempSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="搜索纹样名称、特点..."
            className="w-full pl-10 pr-10 py-2.5 bg-surface-container rounded-xl text-sm text-primary placeholder:text-primary/40 focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
          {tempSearch && (
            <button
              onClick={() => {
                setTempSearch('');
                onChange({ ...localFilters, search: '' });
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2"
            >
              <X className="w-4 h-4 text-primary/50" />
            </button>
          )}
        </div>
        
        <button
          onClick={onToggle}
          className={`relative px-4 py-2.5 rounded-xl transition-colors ${
            expanded || activeCount > 0
              ? 'bg-primary text-on-primary'
              : 'bg-surface-container text-primary'
          }`}
        >
          <span className="text-sm font-medium">
            筛选 {activeCount > 0 && `(${activeCount})`}
          </span>
          {expanded ? (
            <ChevronUp className="w-4 h-4 ml-1 inline" />
          ) : (
            <ChevronDown className="w-4 h-4 ml-1 inline" />
          )}
        </button>
        
        {activeCount > 0 && (
          <button
            onClick={handleClear}
            className="p-2.5 rounded-xl text-primary hover:bg-primary/10"
            title="清除筛选"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* 筛选面板 */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-4">
              {FILTER_CATEGORIES.map(category => {
                const values = localFilters[category.key as keyof FilterOptions] as string[];
                return (
                  <div key={category.key}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-primary/60 tracking-wider uppercase">
                        {category.label}
                      </span>
                      {values.length > 0 && (
                        <button
                          onClick={() => handleOptionToggle(category.key, '')}
                          className="text-xs text-primary/50 hover:text-primary"
                        >
                          清除
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {category.options.map(option => {
                        const isActive = values.includes(option);
                        return (
                          <button
                            key={option}
                            onClick={() => handleOptionToggle(category.key, option)}
                            className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                              isActive
                                ? 'bg-primary text-on-primary'
                                : 'bg-surface-container text-primary hover:bg-primary/10'
                            }`}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}