import { useState, useEffect, MouseEvent } from 'react';
import { Heart, Bookmark, X, User, ThumbsUp, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { supabase, getCurrentUser, getUserLikedWorks, getUserCollectedWorks } from '../lib/supabase';

interface MyWorksProps {
  type: 'likes' | 'collections';
  onBack: () => void;
}

export default function MyWorks({ type, onBack }: MyWorksProps) {
  const [works, setWorks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [selectedWork, setSelectedWork] = useState<any>(null);

  useEffect(() => {
    loadData();
  }, [type]);

  const loadData = async () => {
    setLoading(true);
    const user = await getCurrentUser();
    setCurrentUser(user);
    
    if (user) {
      const data = type === 'likes' 
        ? await getUserLikedWorks(user.id)
        : await getUserCollectedWorks(user.id);
      setWorks(data);
    }
    
    setLoading(false);
  };

  const handleWorkClick = (work: any) => {
    setSelectedWork(work);
  };

  const handleUnlike = async (workId: string) => {
    if (!currentUser) return;
    
    await supabase
      .from('learn_likes')
      .delete()
      .eq('user_id', currentUser.user_id)
      .eq('work_id', workId);
    
    setWorks(works.filter(w => w.id !== workId));
  };

  const handleUncollect = async (workId: string) => {
    if (!currentUser) return;
    
    await supabase
      .from('learn_collections')
      .delete()
      .eq('user_id', currentUser.user_id)
      .eq('work_id', workId);
    
    setWorks(works.filter(w => w.id !== workId));
  };

  return (
    <main className="pt-20 pb-32 min-h-screen">
      {/* Header */}
      <div className="px-4 py-4 flex items-center gap-4 border-b border-primary/10">
        <button onClick={onBack} className="p-2 -ml-2">
          <X className="w-5 h-5 text-primary" />
        </button>
        <h1 className="text-xl font-headline text-primary">
          {type === 'likes' ? '我的点赞' : '我的收藏'}
        </h1>
        <span className="text-sm text-primary/60 ml-auto">{works.length} 个</span>
      </div>

      {/* Content */}
      <div className="p-4">
        {loading ? (
          <div className="text-center py-20 text-primary/60">加载中...</div>
        ) : works.length === 0 ? (
          <div className="text-center py-20">
            {type === 'likes' ? (
              <Heart className="w-16 h-16 text-primary/20 mx-auto mb-4" />
            ) : (
              <Bookmark className="w-16 h-16 text-primary/20 mx-auto mb-4" />
            )}
            <p className="text-primary/60">
              {type === 'likes' ? '还没有点赞任何作品' : '还没有收藏任何作品'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {works.map((work) => (
              <motion.div
                key={work.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -4 }}
                onClick={() => handleWorkClick(work)}
                className="group cursor-pointer bg-surface-container-low rounded-xl overflow-hidden"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={work.image_url}
                    alt={work.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <button
                    onClick={() => type === 'likes' ? handleUnlike(work.id) : handleUncollect(work.id)}
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center"
                  >
                    {type === 'likes' ? (
                      <Heart className="w-4 h-4 fill-current text-error" />
                    ) : (
                      <Bookmark className="w-4 h-4 fill-current text-primary" />
                    )}
                  </button>
                </div>
                <div className="p-3">
                  <h3 className="font-medium text-primary text-sm truncate">{work.title}</h3>
                  <div className="flex items-center gap-3 mt-2 text-xs text-primary/50">
                    <span className="flex items-center gap-1">
                      <ThumbsUp className="w-3 h-3" /> {work.likes || 0}
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye className="w-3 h-3" /> {work.views || 0}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Work Detail Modal */}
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
              className="w-full max-w-lg bg-surface rounded-2xl overflow-hidden"
            >
              <div className="relative">
                <img
                  src={selectedWork.image_url}
                  alt={selectedWork.title}
                  className="w-full max-h-72 object-contain bg-surface-dim"
                />
                <button
                  onClick={() => setSelectedWork(null)}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4">
                <h3 className="text-lg font-headline text-primary mb-2">{selectedWork.title}</h3>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-6 h-6 rounded-full bg-primary-container flex items-center justify-center">
                    <User className="w-3 h-3 text-primary" />
                  </div>
                  <span className="text-sm text-primary/70">{selectedWork.user_nickname}</span>
                </div>
                <p className="text-sm text-primary/70 mb-4">{selectedWork.description}</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => type === 'likes' ? handleUnlike(selectedWork.id) : handleUncollect(selectedWork.id)}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg ${
                      type === 'likes' ? 'bg-error text-white' : 'bg-primary text-on-primary'
                    }`}
                  >
                    {type === 'likes' ? (
                      <>
                        <Heart className="w-4 h-4" /> <span>取消点赞</span>
                      </>
                    ) : (
                      <>
                        <Bookmark className="w-4 h-4" /> <span>取消收藏</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}