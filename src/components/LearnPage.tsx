import { useState, useEffect, useCallback } from 'react';
import { 
  Search, Heart, User, 
  Grid3X3, Clock, Flame, Plus, Layers,
  BookOpen, Image, Video, ThumbsUp, 
  Eye, ChevronRight, PlusCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { supabase, getCurrentUser } from '../lib/supabase';
import PublishWork from './PublishWork';

interface LearnPageProps {
  onNavigate: (view: string) => void;
}

interface Work {
  id: string;
  title: string;
  description: string;
  image_url: string;
  user_id: string;
  user_nickname: string;
  user_avatar: string;
  category: string;
  tags: string[];
  likes: number;
  views: number;
  is_liked: boolean;
  is_collected: boolean;
  created_at: string;
  type?: 'work' | 'tutorial' | 'knowledge';
}

interface Tutorial extends Work {
  steps: { title: string; content: string; image_url: string }[];
  difficulty: string;
  duration: string;
}

const CATEGORIES = [
  { id: 'all', name: '全部', icon: Grid3X3 },
  { id: 'original', name: '原创', icon: Image },
  { id: 'tutorial', name: '教程', icon: Video },
  { id: 'knowledge', name: '科普', icon: BookOpen },
  { id: 'hot', name: '热门', icon: Flame },
];

const TABS = [
  { id: 'works', name: '作品广场' },
  { id: 'tutorials', name: '教程专区' },
  { id: 'knowledge', name: '知识学习' },
];

export default function LearnPage({ onNavigate }: LearnPageProps) {
  const [activeTab, setActiveTab] = useState('works');
  const [activeCategory, setActiveCategory] = useState('all');
  const [works, setWorks] = useState<Work[]>([]);
  const [tutorials, setTutorials] = useState<Tutorial[]>([]);
  const [knowledge, setKnowledge] = useState<Work[]>([]);
  const [selectedWork, setSelectedWork] = useState<Work | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'latest' | 'popular'>('latest');
  const [showPublish, setShowPublish] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    
    const sortField = sortBy === 'latest' ? 'created_at' : 'likes';
    
    // Load works
    let worksQuery = supabase
      .from('learn_works')
      .select('*')
      .order(sortField, { ascending: false })
      .limit(50);
    
    if (activeCategory === 'original') {
      worksQuery = worksQuery.eq('category', '原创纹样');
    } else if (activeCategory === 'hot') {
      worksQuery = worksQuery.order('likes', { ascending: false });
    }
    
    const { data: worksData } = await worksQuery;
    
    // Load tutorials
    const { data: tutorialsData } = await supabase
      .from('learn_tutorials')
      .select('*')
      .order(sortField, { ascending: false })
      .limit(20);
    
    // Load knowledge
    const { data: knowledgeData } = await supabase
      .from('learn_knowledge')
      .select('*')
      .order(sortField, { ascending: false })
      .limit(20);

    setWorks((worksData || []).map(w => ({ ...w, type: 'work' as const })));
    setTutorials((tutorialsData || []).map(t => ({ ...t, type: 'tutorial' as const })));
    setKnowledge((knowledgeData || []).map(k => ({ ...k, type: 'knowledge' as const })));
    setLoading(false);
  }, [activeCategory, sortBy]);

  useEffect(() => {
    loadData();
    checkUser();
  }, [loadData]);

  const checkUser = async () => {
    const user = await getCurrentUser();
    setCurrentUser(user);
  };

  const handleLike = async (workId: string) => {
    if (!currentUser) {
      onNavigate('login');
      return;
    }

    const { data: existing } = await supabase
      .from('learn_likes')
      .select('*')
      .eq('user_id', currentUser.id)
      .eq('work_id', workId)
      .single();

    if (existing) {
      await supabase.from('learn_likes').delete().eq('id', existing.id);
      setWorks(works.map(w => w.id === workId ? { ...w, is_liked: false, likes: Math.max(0, w.likes - 1) } : w));
    } else {
      await supabase.from('learn_likes').insert({ user_id: currentUser.id, work_id: workId });
      setWorks(works.map(w => w.id === workId ? { ...w, is_liked: true, likes: w.likes + 1 } : w));
    }
  };

  const handleCollect = async (workId: string) => {
    if (!currentUser) {
      onNavigate('login');
      return;
    }

    const { data: existing } = await supabase
      .from('learn_collections')
      .select('*')
      .eq('user_id', currentUser.id)
      .eq('work_id', workId)
      .single();

    if (existing) {
      await supabase.from('learn_collections').delete().eq('id', existing.id);
      setWorks(works.map(w => w.id === workId ? { ...w, is_collected: false } : w));
    } else {
      await supabase.from('learn_collections').insert({ user_id: currentUser.id, work_id: workId });
      setWorks(works.map(w => w.id === workId ? { ...w, is_collected: true } : w));
    }
  };

  const handlePublishSuccess = () => {
    loadData();
  };

  const filteredWorks = activeCategory === 'all' || activeCategory === 'hot'
    ? works
    : activeCategory === 'original'
    ? works.filter(w => w.category === '原创纹样')
    : activeCategory === 'tutorial'
    ? []
    : [];

  const renderWorkCard = (work: Work) => (
    <motion.div
      key={work.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -8 }}
      onClick={() => setSelectedWork(work)}
      className="group cursor-pointer bg-surface-container-low rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={work.image_url}
          alt={work.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300?text=作品图片';
          }}
        />
        <motion.div
          initial={{ opacity: 0 }}
          whileHover={{ opacity: 1 }}
          className="absolute inset-0 bg-black/40 flex items-center justify-center gap-4"
        >
          <button
            onClick={(e) => { e.stopPropagation(); handleLike(work.id); }}
            className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center"
          >
            <Heart className={`w-5 h-5 ${work.is_liked ? 'fill-current text-error' : 'text-white'}`} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); handleCollect(work.id); }}
            className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center"
          >
            <Layers className={`w-5 h-5 ${work.is_collected ? 'fill-current text-primary' : 'text-white'}`} />
          </button>
        </motion.div>
        {work.category && (
          <div className="absolute top-2 left-2 px-2 py-1 bg-primary text-on-primary text-xs rounded">
            {work.category}
          </div>
        )}
      </div>
      
      <div className="p-4">
        <h3 className="text-base font-headline text-primary mb-2 truncate">{work.title}</h3>
        <div className="flex items-center gap-2 mb-2">
          <div className="w-5 h-5 rounded-full bg-primary-container flex items-center justify-center">
            <User className="w-2.5 h-2.5 text-primary" />
          </div>
          <span className="text-xs text-primary/60 truncate">{work.user_nickname}</span>
        </div>
        <div className="flex flex-wrap gap-1 mb-2">
          {work.tags?.slice(0, 2).map((tag, idx) => (
            <span key={idx} className="text-[10px] px-2 py-0.5 bg-surface-container rounded-full text-primary/70">
              {tag}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-3 text-xs text-primary/50">
          <span className="flex items-center gap-1">
            <ThumbsUp className="w-3 h-3" /> {work.likes}
          </span>
          <span className="flex items-center gap-1">
            <Eye className="w-3 h-3" /> {work.views}
          </span>
        </div>
      </div>
    </motion.div>
  );

  const renderTutorialCard = (tutorial: Tutorial) => (
    <motion.div
      key={tutorial.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      onClick={() => setSelectedWork(tutorial)}
      className="group cursor-pointer bg-surface-container-low rounded-xl overflow-hidden"
    >
      <div className="relative aspect-video">
        <img
          src={tutorial.image_url}
          alt={tutorial.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x225?text=教程封面';
          }}
        />
        <div className="absolute top-3 right-3 px-2 py-1 bg-primary text-on-primary text-xs rounded">
          {tutorial.difficulty || '初级'}
        </div>
      </div>
      <div className="p-4">
        <h3 className="text-base font-headline text-primary mb-2">{tutorial.title}</h3>
        <p className="text-sm text-primary/60 line-clamp-2 mb-3">{tutorial.description}</p>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-primary-container flex items-center justify-center">
              <User className="w-2.5 h-2.5 text-primary" />
            </div>
            <span className="text-xs text-primary/60">{(tutorial as any).author_nickname || tutorial.user_nickname}</span>
          </div>
          {tutorial.duration && (
            <span className="text-xs text-primary/50">{tutorial.duration}</span>
          )}
        </div>
      </div>
    </motion.div>
  );

  const renderKnowledgeCard = (item: Work) => (
    <motion.div
      key={item.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ x: 4 }}
      onClick={() => setSelectedWork(item)}
      className="flex gap-4 p-4 bg-surface-container-low rounded-xl cursor-pointer"
    >
      <div className="w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden">
        <img 
          src={item.image_url || (item as any).cover_image} 
          alt={item.title} 
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/96x96?text=科普';
          }}
        />
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="text-base font-headline text-primary mb-1 truncate">{item.title}</h3>
        <p className="text-sm text-primary/60 line-clamp-2 mb-2">{item.description || (item as any).summary}</p>
        <div className="flex items-center gap-3 text-xs text-primary/50">
          <span>{item.user_nickname}</span>
          <span>{new Date(item.created_at).toLocaleDateString()}</span>
          <span className="flex items-center gap-1">
            <Eye className="w-3 h-3" /> {item.views}
          </span>
        </div>
      </div>
      <ChevronRight className="w-5 h-5 text-primary/30 self-center" />
    </motion.div>
  );

  const getCurrentList = () => {
    if (activeTab === 'works') return filteredWorks;
    if (activeTab === 'tutorials') return tutorials;
    if (activeTab === 'knowledge') return knowledge;
    return [];
  };

  const getCount = () => {
    if (activeTab === 'works') return filteredWorks.length;
    if (activeTab === 'tutorials') return tutorials.length;
    if (activeTab === 'knowledge') return knowledge.length;
    return 0;
  };

  return (
    <main className="pt-16 pb-32 min-h-screen">
      {/* 顶部导航 */}
      <div className="sticky top-0 z-40 bg-surface/95 backdrop-blur-sm border-b border-primary/10">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-headline text-primary">学习中心</h1>
            {currentUser ? (
              <button 
                onClick={() => setShowPublish(true)}
                className="flex items-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-lg text-sm"
              >
                <PlusCircle className="w-4 h-4" />
                发布作品
              </button>
            ) : (
              <button 
                onClick={() => onNavigate('login')}
                className="flex items-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-lg text-sm"
              >
                登录后发布
              </button>
            )}
          </div>
          
          {/* 搜索框 */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/50" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索作品、教程..."
              className="w-full pl-10 pr-4 py-2.5 bg-surface-container rounded-xl text-sm text-primary placeholder:text-primary/40 focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          
          {/* 分类标签 */}
          <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4">
            {CATEGORIES.map(cat => {
              const Icon = cat.icon;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm whitespace-nowrap transition-colors ${
                    activeCategory === cat.id
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container text-primary hover:bg-primary/10'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>
        
        {/* Tab切换 */}
        <div className="flex border-b border-primary/10">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-3 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'text-primary border-b-2 border-primary'
                  : 'text-primary/60 hover:text-primary'
              }`}
            >
              {tab.name}
            </button>
          ))}
        </div>
      </div>

      {/* 内容区域 */}
      <div className="p-4">
        {/* 排序 */}
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm text-primary/60">
            {activeTab === 'works' && `${getCount()} 个作品`}
            {activeTab === 'tutorials' && `${getCount()} 个教程`}
            {activeTab === 'knowledge' && `${getCount()} 篇科普`}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setSortBy('latest')}
              className={`px-3 py-1 text-xs rounded-full ${
                sortBy === 'latest' ? 'bg-primary text-on-primary' : 'bg-surface-container text-primary'
              }`}
            >
              <Clock className="w-3 h-3 inline mr-1" />最新
            </button>
            <button
              onClick={() => setSortBy('popular')}
              className={`px-3 py-1 text-xs rounded-full ${
                sortBy === 'popular' ? 'bg-primary text-on-primary' : 'bg-surface-container text-primary'
              }`}
            >
              <Flame className="w-3 h-3 inline mr-1" />热门
            </button>
          </div>
        </div>

        {/* 加载状态 */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-primary/60">加载中...</div>
          </div>
        ) : getCurrentList().length === 0 ? (
          <div className="text-center py-20">
            <BookOpen className="w-16 h-16 text-primary/20 mx-auto mb-4" />
            <p className="text-primary/60 mb-4">暂无作品，快来发布第一个吧！</p>
            {currentUser ? (
              <button 
                onClick={() => setShowPublish(true)}
                className="px-6 py-2 bg-primary text-on-primary rounded-lg"
              >
                <Plus className="w-4 h-4 inline mr-2" />发布作品
              </button>
            ) : (
              <button 
                onClick={() => onNavigate('login')}
                className="px-6 py-2 bg-primary text-on-primary rounded-lg"
              >
                登录后发布
              </button>
            )}
          </div>
        ) : (
          <>
            {/* 作品广场 */}
            {activeTab === 'works' && (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {(filteredWorks as Work[]).map(work => renderWorkCard(work))}
              </div>
            )}

            {/* 教程专区 */}
            {activeTab === 'tutorials' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {tutorials.map(tutorial => renderTutorialCard(tutorial))}
              </div>
            )}

            {/* 知识学习 */}
            {activeTab === 'knowledge' && (
              <div className="space-y-4">
                {knowledge.map(item => renderKnowledgeCard(item))}
              </div>
            )}
          </>
        )}
      </div>

      {/* 作品详情弹窗 */}
      <AnimatePresence>
        {selectedWork && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setSelectedWork(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl bg-surface rounded-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
            >
              <div className="relative">
                <img
                  src={selectedWork.image_url || (selectedWork as any).cover_image}
                  alt={selectedWork.title}
                  className="w-full max-h-72 object-contain bg-surface-dim"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300?text=作品图片';
                  }}
                />
                <button
                  onClick={() => setSelectedWork(null)}
                  className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white"
                >
                  ✕
                </button>
              </div>
              
              <div className="p-6">
                <h2 className="text-2xl font-headline text-primary mb-2">{selectedWork.title}</h2>
                
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center">
                    <User className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-sm text-primary">{selectedWork.user_nickname}</span>
                  <span className="text-primary/30">•</span>
                  <span className="text-sm text-primary/60">{new Date(selectedWork.created_at).toLocaleDateString()}</span>
                </div>
                
                <p className="text-primary/80 mb-6">{selectedWork.description || (selectedWork as any).summary}</p>
                
                {selectedWork.tags && selectedWork.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-6">
                    {selectedWork.tags.map((tag, idx) => (
                      <span key={idx} className="px-3 py-1 bg-surface-container rounded-full text-sm text-primary">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                
                <div className="flex gap-3">
                  <button
                    onClick={() => handleLike(selectedWork.id)}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl ${
                      selectedWork.is_liked
                        ? 'bg-error text-white'
                        : 'bg-surface-container text-primary'
                    }`}
                  >
                    <ThumbsUp className="w-5 h-5" />
                    <span>{selectedWork.likes}</span>
                  </button>
                  <button
                    onClick={() => handleCollect(selectedWork.id)}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl ${
                      selectedWork.is_collected
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container text-primary'
                    }`}
                  >
                    <Layers className="w-5 h-5" />
                    <span>收藏</span>
                  </button>
                  <button
                    onClick={() => { setSelectedWork(null); onNavigate('editor'); }}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-secondary text-white rounded-xl"
                  >
                    <Image className="w-5 h-5" />
                    <span>二次创作</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 发布作品弹窗 */}
      <AnimatePresence>
        {showPublish && (
          <PublishWork 
            onClose={() => setShowPublish(false)} 
            onSuccess={handlePublishSuccess}
          />
        )}
      </AnimatePresence>
    </main>
  );
}