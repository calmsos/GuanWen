import { useState, useEffect } from 'react';
import { X, User, ThumbsUp, Eye, Trash2, Share2, Edit3, Image, Clock, SortAsc } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { supabase, getCurrentUser, getUserArtworks, deleteArtwork } from '../lib/supabase';

interface MyCreationsProps {
  onBack: () => void;
  onEdit: (artwork: any) => void;
}

export default function MyCreations({ onBack, onEdit }: MyCreationsProps) {
  const [artworks, setArtworks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'name'>('newest');
  const [selectedArtwork, setSelectedArtwork] = useState<any>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    loadArtworks();
  }, [sortBy]);

  const loadArtworks = async () => {
    setLoading(true);
    const user = await getCurrentUser();
    setCurrentUser(user);
    
    if (user) {
      const data = await getUserArtworks(user.id);
      let sorted = [...data];
      
      if (sortBy === 'newest') {
        sorted.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      } else if (sortBy === 'oldest') {
        sorted.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
      } else if (sortBy === 'name') {
        sorted.sort((a, b) => a.title.localeCompare(b.title, 'zh'));
      }
      
      setArtworks(sorted);
    }
    
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    await deleteArtwork(id);
    setArtworks(artworks.filter(a => a.id !== id));
    setDeleteConfirm(null);
    setSelectedArtwork(null);
  };

  const handleShare = async (artwork: any) => {
    try {
      const response = await fetch(artwork.image_url);
      const blob = await response.blob();
      const file = new File([blob], `${artwork.title}.png`, { type: 'image/png' });
      
      if (navigator.share) {
        await navigator.share({
          title: artwork.title,
          text: artwork.description || '观纹作品',
          files: [file]
        });
      } else {
        await navigator.clipboard.writeText(artwork.image_url);
        alert('图片链接已复制到剪贴板');
      }
    } catch (err) {
      console.error('分享失败:', err);
    }
  };

  return (
    <main className="fixed inset-0 mt-14 bg-background flex flex-col">
      {/* Header */}
      <div className="flex-shrink-0 flex items-center justify-between px-4 py-3 border-b border-primary/10 bg-surface/80">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 -ml-2 rounded-lg hover:bg-primary/10">
            <X className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-headline text-primary">我的创作</h1>
          <span className="text-sm text-primary/60">{artworks.length} 个作品</span>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-2 py-1.5 text-xs bg-surface-container rounded-lg text-primary"
          >
            <option value="newest">最新优先</option>
            <option value="oldest">最早优先</option>
            <option value="name">名称排序</option>
          </select>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <div className="flex items-center justify-center h-40">
            <div className="animate-pulse text-primary/60">加载中...</div>
          </div>
        ) : artworks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-60 text-center">
            <Image className="w-16 h-16 text-primary/20 mb-4" />
            <p className="text-primary/60 mb-4">还没有创作任何作品</p>
            <p className="text-sm text-primary/40 mb-4">快去创作你的第一个纹样吧</p>
            <button
              onClick={() => onEdit(null)}
              className="px-6 py-2.5 bg-primary text-on-primary rounded-lg text-sm"
            >
              开始创作
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {artworks.map((artwork) => (
              <motion.div
                key={artwork.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -4 }}
                onClick={() => setSelectedArtwork(artwork)}
                className="group cursor-pointer bg-surface-container-low rounded-xl overflow-hidden"
              >
                <div className="relative aspect-square overflow-hidden bg-surface-dim">
                  <img
                    src={artwork.image_url}
                    alt={artwork.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="%23f5f5f5" width="100" height="100"/><text x="50" y="50" text-anchor="middle" dy=".3em" fill="%23999" font-size="12">加载中</text></svg>';
                    }}
                  />
                </div>
                <div className="p-3">
                  <h3 className="text-sm font-medium text-primary truncate">{artwork.title}</h3>
                  <div className="flex items-center gap-2 mt-1.5 text-xs text-primary/50">
                    <Clock className="w-3 h-3" />
                    <span>{new Date(artwork.created_at).toLocaleDateString('zh-CN')}</span>
                  </div>
                  {artwork.tags && artwork.tags.length > 0 && (
                    <div className="flex gap-1 mt-2 flex-wrap">
                      {artwork.tags.slice(0, 2).map((tag: string, idx: number) => (
                        <span key={idx} className="text-[10px] px-1.5 py-0.5 bg-surface-container rounded-full text-primary/70">
                          {tag}
                        </span>
                      ))}
                      {artwork.tags.length > 2 && (
                        <span className="text-[10px] text-primary/50">+{artwork.tags.length - 2}</span>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Artwork Detail Modal */}
      <AnimatePresence>
        {selectedArtwork && !deleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setSelectedArtwork(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-surface rounded-2xl overflow-hidden"
            >
              <div className="relative">
                <img
                  src={selectedArtwork.image_url}
                  alt={selectedArtwork.title}
                  className="w-full max-h-72 object-contain bg-surface-dim"
                />
                <button
                  onClick={() => setSelectedArtwork(null)}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4">
                <h3 className="text-lg font-headline text-primary mb-2">{selectedArtwork.title}</h3>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-6 h-6 rounded-full bg-primary-container flex items-center justify-center">
                    <User className="w-3 h-3 text-primary" />
                  </div>
                  <span className="text-sm text-primary/70">我创作的</span>
                  <span className="text-primary/30">•</span>
                  <Clock className="w-3.5 h-3.5 text-primary/50" />
                  <span className="text-sm text-primary/50">{new Date(selectedArtwork.created_at).toLocaleDateString('zh-CN')}</span>
                </div>
                {selectedArtwork.description && (
                  <p className="text-sm text-primary/70 mb-4">{selectedArtwork.description}</p>
                )}
                {selectedArtwork.tags && selectedArtwork.tags.length > 0 && (
                  <div className="flex gap-1.5 mb-4 flex-wrap">
                    {selectedArtwork.tags.map((tag: string, idx: number) => (
                      <span key={idx} className="px-2 py-1 bg-surface-container rounded-full text-xs text-primary">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                <div className="flex gap-2">
                  <button
                    onClick={() => onEdit(selectedArtwork)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-on-primary rounded-lg text-sm"
                  >
                    <Edit3 className="w-4 h-4" />
                    <span>二次编辑</span>
                  </button>
                  <button
                    onClick={() => handleShare(selectedArtwork)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-surface-container text-primary rounded-lg text-sm"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>分享</span>
                  </button>
                  <button
                    onClick={() => setDeleteConfirm(selectedArtwork.id)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-error/10 text-error rounded-lg text-sm"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>删除</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirm Modal */}
      <AnimatePresence>
        {deleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setDeleteConfirm(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-surface rounded-2xl overflow-hidden p-6"
            >
              <h3 className="text-lg font-headline text-primary text-center mb-2">确认删除</h3>
              <p className="text-sm text-primary/70 text-center mb-6">删除后无法恢复，确定要删除这个作品吗？</p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 px-4 py-2.5 bg-surface-container text-primary rounded-lg text-sm"
                >
                  取消
                </button>
                <button
                  onClick={() => handleDelete(deleteConfirm)}
                  className="flex-1 px-4 py-2.5 bg-error text-white rounded-lg text-sm"
                >
                  删除
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}