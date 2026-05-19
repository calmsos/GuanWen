import { useState, useRef, ChangeEvent } from 'react';
import { X, Upload, Image, Video, BookOpen, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { supabase, getCurrentUser } from '../lib/supabase';

interface PublishWorkProps {
  onClose: () => void;
  onSuccess: () => void;
}

type WorkType = 'original' | 'tutorial' | 'knowledge';

const WORK_TYPES = [
  { id: 'original', label: '原创纹样', icon: Image, color: '#8B4513', desc: '分享你设计的原创纹样作品' },
  { id: 'tutorial', label: '纹样教程', icon: Video, color: '#2552CA', desc: '分享纹样绘制或制作教程' },
  { id: 'knowledge', label: '传统科普', icon: BookOpen, color: '#2C5F2D', desc: '分享传统纹样的文化知识' },
];

export default function PublishWork({ onClose, onSuccess }: PublishWorkProps) {
  const [workType, setWorkType] = useState<WorkType>('original');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [preview, setPreview] = useState<string | null>(null);
  const [tags, setTags] = useState('');
  const [difficulty, setDifficulty] = useState('初级');
  const [duration, setDuration] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setImageUrl(dataUrl);
      setPreview(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleImageUrlChange = (url: string) => {
    setImageUrl(url);
    setPreview(url);
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      setError('请输入作品标题');
      return;
    }
    if (!imageUrl && workType !== 'knowledge') {
      setError('请上传作品图片或输入图片链接');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const user = await getCurrentUser();
      if (!user) {
        setError('请先登录');
        setLoading(false);
        return;
      }

      const tagList = tags.split(',').map(t => t.trim()).filter(Boolean);

      if (workType === 'original') {
        const { error } = await supabase.from('learn_works').insert({
          title: title.trim(),
          description: description.trim(),
          image_url: imageUrl || 'https://via.placeholder.com/400x300?text=作品图片',
          user_id: user.id,
          user_nickname: '用户',
          category: '原创纹样',
          tags: tagList,
          likes: 0,
          views: 0,
        });
        if (error) throw error;
      } else if (workType === 'tutorial') {
        const { error } = await supabase.from('learn_tutorials').insert({
          title: title.trim(),
          cover_image: imageUrl || 'https://via.placeholder.com/400x300?text=教程封面',
          description: description.trim(),
          author_id: user.id,
          author_nickname: '用户',
          tags: tagList,
          difficulty: difficulty,
          duration: duration || '30分钟',
          likes: 0,
          views: 0,
          steps: [],
        });
        if (error) throw error;
      } else if (workType === 'knowledge') {
        const { error } = await supabase.from('learn_knowledge').insert({
          title: title.trim(),
          cover_image: imageUrl || 'https://via.placeholder.com/400x300?text=科普封面',
          summary: description.trim(),
          content: description.trim(),
          category: '传统科普',
          tags: tagList,
          views: 0,
        });
        if (error) throw error;
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setError('发布失败: ' + (err.message || '请重试'));
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-surface rounded-2xl overflow-hidden max-h-[90vh] flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-primary/10">
          <h2 className="text-lg font-headline text-primary">发布作品</h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-primary/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Work Type Selection */}
          <div>
            <label className="text-sm text-primary block mb-2">选择作品类型</label>
            <div className="grid grid-cols-3 gap-2">
              {WORK_TYPES.map((type) => {
                const Icon = type.icon;
                return (
                  <button
                    key={type.id}
                    onClick={() => setWorkType(type.id as WorkType)}
                    className={`p-3 rounded-xl border-2 transition-all text-center ${
                      workType === type.id
                        ? 'border-primary bg-primary/5'
                        : 'border-primary/20 hover:border-primary/40'
                    }`}
                  >
                    <Icon className="w-6 h-6 mx-auto mb-1" style={{ color: type.color }} />
                    <span className="text-xs text-primary font-medium">{type.label}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-primary/60 mt-2">
              {WORK_TYPES.find(t => t.id === workType)?.desc}
            </p>
          </div>

          {/* Title */}
          <div>
            <label className="text-sm text-primary block mb-1">作品标题 *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="给作品起个名字"
              className="w-full px-3 py-2.5 bg-surface-container rounded-lg text-sm text-primary"
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-sm text-primary block mb-1">
              {workType === 'knowledge' ? '科普内容' : '作品描述'}
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                workType === 'knowledge'
                  ? '介绍传统纹样的文化背景、历史渊源...'
                  : workType === 'tutorial'
                  ? '描述教程的主要内容和学习收获...'
                  : '描述你的创作灵感、使用的技法...'
              }
              className="w-full px-3 py-2.5 bg-surface-container rounded-lg text-sm text-primary h-24 resize-none"
            />
          </div>

          {/* Image Upload */}
          <div>
            <label className="text-sm text-primary block mb-1">
              {workType === 'knowledge' ? '封面图片' : '作品图片'} {workType !== 'knowledge' && '*'}
            </label>
            {preview ? (
              <div className="relative rounded-lg overflow-hidden">
                <img src={preview} alt="预览" className="w-full h-40 object-cover" />
                <button
                  onClick={() => { setPreview(null); setImageUrl(''); }}
                  className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="border-2 border-dashed border-primary/30 rounded-lg p-6 text-center">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-col items-center gap-2 text-primary/60"
                >
                  <Upload className="w-8 h-8" />
                  <span className="text-sm">点击上传图片</span>
                </button>
                <div className="mt-3 flex items-center gap-2">
                  <div className="flex-1 h-px bg-primary/20"></div>
                  <span className="text-xs text-primary/40">或</span>
                  <div className="flex-1 h-px bg-primary/20"></div>
                </div>
                <input
                  type="url"
                  placeholder="输入图片链接"
                  onChange={(e) => handleImageUrlChange(e.target.value)}
                  className="mt-3 w-full px-3 py-2 bg-surface-container rounded-lg text-sm text-primary"
                />
              </div>
            )}
          </div>

          {/* Tutorial-specific fields */}
          {workType === 'tutorial' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-primary block mb-1">难度</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full px-3 py-2.5 bg-surface-container rounded-lg text-sm text-primary"
                >
                  <option>入门</option>
                  <option>初级</option>
                  <option>中级</option>
                  <option>高级</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-primary block mb-1">时长</label>
                <input
                  type="text"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="如：30分钟"
                  className="w-full px-3 py-2.5 bg-surface-container rounded-lg text-sm text-primary"
                />
              </div>
            </div>
          )}

          {/* Tags */}
          <div>
            <label className="text-sm text-primary block mb-1">标签（用逗号分隔）</label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="如：国风, 传统, 牡丹"
              className="w-full px-3 py-2.5 bg-surface-container rounded-lg text-sm text-primary"
            />
          </div>

          {/* Error */}
          {error && (
            <div className="p-3 bg-error/10 text-error rounded-lg text-sm">
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-primary/10">
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full py-3 bg-primary text-on-primary rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-primary/90 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                发布中...
              </>
            ) : (
              <>
                <Upload className="w-5 h-5" />
                立即发布
              </>
            )}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}