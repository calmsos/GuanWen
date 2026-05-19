-- 观纹学习页面数据表
-- 创建时间: 2026-04-28

-- 1. 作品表
CREATE TABLE IF NOT EXISTS learning_works (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT NOT NULL,
  author_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  category TEXT,
  tags TEXT[] DEFAULT '{}',
  likes_count INTEGER DEFAULT 0,
  views_count INTEGER DEFAULT 0,
  is_public BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. 教程表
CREATE TABLE IF NOT EXISTS learning_tutorials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  cover_image TEXT,
  author_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  steps JSONB DEFAULT '[]'::jsonb,
  tags TEXT[] DEFAULT '{}',
  likes_count INTEGER DEFAULT 0,
  views_count INTEGER DEFAULT 0,
  is_public BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. 知识科普表
CREATE TABLE IF NOT EXISTS knowledge_articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  summary TEXT,
  cover_image TEXT,
  content TEXT NOT NULL,
  category TEXT,
  tags TEXT[] DEFAULT '{}',
  views_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. 点赞记录表
CREATE TABLE IF NOT EXISTS work_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  work_id UUID REFERENCES learning_works(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, work_id)
);

CREATE TABLE IF NOT EXISTS tutorial_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  tutorial_id UUID REFERENCES learning_tutorials(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, tutorial_id)
);

-- 5. 收藏记录表
CREATE TABLE IF NOT EXISTS user_Collections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  work_id UUID REFERENCES learning_works(id) ON DELETE CASCADE,
  tutorial_id UUID REFERENCES learning_tutorials(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. 用户作品/教程关联
CREATE TABLE IF NOT EXISTS user_content (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  work_id UUID REFERENCES learning_works(id) ON DELETE CASCADE,
  tutorial_id UUID REFERENCES learning_tutorials(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 索引
CREATE INDEX idx_works_category ON learning_works(category);
CREATE INDEX idx_works_author ON learning_works(author_id);
CREATE INDEX idx_works_likes ON learning_works(likes_count);
CREATE INDEX idx_tutorials_category ON learning_tutorials(category);
CREATE INDEX idx_tutorials_likes ON learning_tutorials(likes_count);
CREATE INDEX idx_knowledge_category ON knowledge_articles(category);
CREATE INDEX idx_work_likes_user ON work_likes(user_id);
CREATE INDEX idx_tutorial_likes_user ON tutorial_likes(user_id);

-- RLS策略
ALTER TABLE learning_works ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_tutorials ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE tutorial_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_Collections ENABLE ROW LEVEL SECURITY;

-- 公开读取
CREATE POLICY "works are viewable by everyone" ON learning_works FOR SELECT USING (true);
CREATE POLICY "tutorials are viewable by everyone" ON learning_tutorials FOR SELECT USING (true);
CREATE POLICY "knowledgeArticles are viewable by everyone" ON knowledge_articles FOR SELECT USING (true);

-- 用户操作
CREATE POLICY "users can insert works" ON learning_works FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY "users can update own works" ON learning_works FOR UPDATE USING (auth.uid() = author_id);
CREATE POLICY "users can delete own works" ON learning_works FOR DELETE USING (auth.uid() = author_id);

CREATE POLICY "users can insert tutorials" ON learning_tutorials FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY "users can update own tutorials" ON learning_tutorials FOR UPDATE USING (auth.uid() = author_id);
CREATE POLICY "users can delete own tutorials" ON learning_tutorials FOR DELETE USING (auth.uid() = author_id);

CREATE POLICY "users can like works" ON work_likes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "users can unlike works" ON work_likes FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "users can like tutorials" ON tutorial_likes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "users can unlike tutorials" ON tutorial_likes FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "users can manage collections" ON user_Collections FOR ALL USING (auth.uid() = user_id);

-- 插入示例知识科普文章
INSERT INTO knowledge_articles (title, summary, cover_image, content, category, tags) VALUES
('什么是传统纹样', '传统纹样是中国传统文化的重要组成部分，承载着丰富的文化内涵和审美价值。', '',
'传统纹样是中国传统文化的重要组成部分，承载着丰富的文化内涵和审美价值。纹样来源于生活，经过艺术化处理，形成独特的视觉语言。

纹样的分类：
1. 几何纹样：云纹、回纹、水波纹等
2. 植物纹样：卷草、牡丹、莲花等
3. 动物纹样：龙凤、龟鹤、蝴蝶等
4. 人物纹样：仕女、历史故事等
5. 字符纹样：福禄寿喜等

纹样的应用范围广泛，包括建筑装饰、陶瓷器具、纺织衣物、书籍装帧等多个领域。', 
'科普', ARRAY['纹样', '传统文化', '基础']),


('中国结的编制方法', '中国结是中国传统手工编织艺术品，具有深厚的文化底蕴。', '',
'中国结是中国传统手工编织艺术品，具有深厚的文化底蕴。起源于“上古结绳记事”，在唐代发展到高峰。

主要特点：
1. 造型优美
2. 色彩鲜艳
3. 寓意吉祥
4. 实用性强

常用编制工具：剪刀、镊子、珠针、编绳

基本编制步骤：
1. 准备材料
2. 学习基础结式
3. 组合造型
4. 修剪整理', 
'教程', ARRAY['中国结', '手工', '编织']),

('敦煌壁画艺术', '敦煌壁画是中国古代艺术的瑰宝，展现了丝绸之路的文化交流。', '',
'敦煌莫高窟位于甘肃省敦煌市南郊，是中国四大石窟之一。始建于东晋时期，历经千年营造，形成庞大的艺术宝库。

艺术特点：
1. 规模宏大：现存洞窟500余个，壁画面积超过5万平方米
2. 内容丰富：包含佛教故事、历史故事、神话传说等
3. 色彩鲜艳：使用天然矿物颜料，色彩持久不褪
4. 中西合璧：融合了印度、波斯、希腊等艺术风格

代表作品：飞天壁画、九色鹿故事壁画等', 
'知识', ARRAY['敦煌', '壁画', '石窟艺术']),

('傩文化与傩面艺术', '傩是中国传统文化中驱邪避灾的仪式，傩面是重要的象征符号。', '',
'傩文化是中国传统文化中驱邪避灾的仪式文化，至今已有数千年历史。傩面具是傩祭仪式中使用的道具，具有强烈的视觉冲击力。

傩面分类：
1. 凶神：如开山、二郎神等
2. 善神：如、土地、财神等
3. 鬼怪：如小鬼、夜叉等

艺术特色：
1. 造型夸张
2. 色彩鲜烈
3. 线条粗犷
4. 寓意深刻

现代应用���
��面元素已广泛应用于平面设计、动漫创作、装饰艺术等领域。', 
'知识', ARRAY['傩面', '传统文化', '非遗']);