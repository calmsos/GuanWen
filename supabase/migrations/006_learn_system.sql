-- 学习中心数据表
-- 创建时间: 2026-04-28

-- 1. 作品表
CREATE TABLE IF NOT EXISTS learn_works (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  user_nickname TEXT,
  user_avatar TEXT,
  category TEXT DEFAULT 'original',
  tags TEXT[] DEFAULT '{}',
  likes INTEGER DEFAULT 0,
  views INTEGER DEFAULT 0,
  is_public BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. 教程表
CREATE TABLE IF NOT EXISTS learn_tutorials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  user_nickname TEXT,
  content TEXT,
  steps JSONB DEFAULT '[]'::jsonb,
  difficulty TEXT DEFAULT '初级',
  duration TEXT DEFAULT '30分钟',
  likes INTEGER DEFAULT 0,
  views INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. 知识科普表
CREATE TABLE IF NOT EXISTS learn_knowledge (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT NOT NULL,
  content TEXT,
  category TEXT,
  author TEXT,
  likes INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. 点赞表
CREATE TABLE IF NOT EXISTS learn_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  work_id UUID REFERENCES learn_works(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, work_id)
);

-- 5. 收藏表
CREATE TABLE IF NOT EXISTS learn_collections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  work_id UUID REFERENCES learn_works(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, work_id)
);

-- 6. 关注表
CREATE TABLE IF NOT EXISTS learn_follows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  follower_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  following_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(follower_id, following_id)
);

-- 创建索引
CREATE INDEX idx_works_user ON learn_works(user_id);
CREATE INDEX idx_works_likes ON learn_works(likes);
CREATE INDEX idx_works_created ON learn_works(created_at);
CREATE INDEX idx_tutorials_user ON learn_tutorials(user_id);
CREATE INDEX idx_likes_user ON learn_likes(user_id);
CREATE INDEX idx_collections_user ON learn_collections(user_id);
CREATE INDEX idx_follows_follower ON learn_follows(follower_id);

-- 启用RLS
ALTER TABLE learn_works ENABLE ROW LEVEL SECURITY;
ALTER TABLE learn_tutorials ENABLE ROW LEVEL SECURITY;
ALTER TABLE learn_knowledge ENABLE ROW LEVEL SECURITY;
ALTER TABLE learn_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE learn_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE learn_follows ENABLE ROW LEVEL SECURITY;

-- RLS策略
CREATE POLICY "works public read" ON learn_works FOR SELECT USING (true);
CREATE POLICY "works user insert" ON learn_works FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "works user update" ON learn_works FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "works user delete" ON learn_works FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "tutorials public read" ON learn_tutorials FOR SELECT USING (true);
CREATE POLICY "tutorials user insert" ON learn_tutorials FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "knowledge public read" ON learn_knowledge FOR SELECT USING (true);

CREATE POLICY "likes user" ON learn_likes FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "collections user" ON learn_collections FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "follows user" ON learn_follows FOR ALL USING (auth.uid() = follower_id);

-- 插入示例数据
INSERT INTO learn_works (title, description, image_url, user_nickname, tags, likes, views) VALUES
('创意敦煌壁画', '融合现代审美的敦煌壁画创作', 'https://lh3.googleusercontent.com/aida-public/AB6AXuCv7AyEEUS6ytoIcutN1beope_IXiPHNjXFmvWa8Hac87Z0ySblFc7I6StjPsXLuIoq03IA7BBHV_pr_IhTL4sE9W918T_jKx6_WrxuekyDz1f7vRy7GB1zChruCag5DZ8biIksfmAhvLx5DdyIuRoAM4HJIkr1Wfjweb-ZT0MKPmkdXgDfISwCfb5rtIkGyUtuCn-O7RGJz1Wwos1mWiq7q5bGG-CueGyXO6kX0PlRGEC0Rbd68czWjdTfcnypiuskYn8rkUR4YwO3', '纹样爱好者', ARRAY['敦煌', '壁画', '创新'], 128, 892),
('青花瓷纹样', '传统青花纹样的现代演绎', 'https://lh3.googleusercontent.com/aida-public/AB6AXuAONalwlM4VPLTt7Pjyj_F6wqzm9XZrkXlKfFeLmu7aGj6mD3BZF3oBJ8iOjLMEV0-z-oxtmyicKtrXRzKWpwV68YNtN1CYVB_on8ja7yur_nmjzDccGBUW798UE_24lVbNVK98ne76a-zqB2oQKgDHwtHBiFXJsUox4ZZic9f4xwXUbIKFMOrumRm9gENuwCvWB2um1PWHMVjSEv7LuDszbRWBcTcf4D_46Kqhr7ckZ2WltjSZtZQOcVLy8SArwCiOSin9o9TGkfiH', '青花匠人', ARRAY['青花', '陶瓷', '传统'], 256, 1234),
('吉祥剪纸', '新年吉祥剪纸创作', 'https://lh3.googleusercontent.com/aida-public/AB6AXuDCwK1Y9PU6O7aStgb3VqreFg2hikBsbnL8V8rUbldnKtXcbFrfkfixU1cNpgRozI_UZ-LC9LiYWbUI3qTNHlP-9DVbn7coiqZ-fRnifYcCX4AeXnO-1fAZMPnXN6zI729jeXV0UsQU54MvA7ZbtRfnWBwB_7JFGuyL6aN5XcIxh2m4B7mdTuhhMtqSaBhWnNOleYKzEjBKYPdAuZkM9ZL7rRQyFZyNWaQG8M-7KA4-duFHIQcHVqWbAjqM91T6BDgwM9Kf_WkkKXOu', '剪纸艺人', ARRAY['剪纸', '吉祥', '新年'], 89, 567);

INSERT INTO learn_tutorials (title, description, image_url, user_nickname, difficulty, duration, likes, views) VALUES
('青花纹样绘制教程', '从零开始学习青花纹样的绘制技巧', 'https://lh3.googleusercontent.com/aida-public/AB6AXuAONalwlM4VPLTt7Pjyj_F6wqzm9XZrkXlKfFeLmu7aGj6mD3BZF3oBJ8iOjLMEV0-z-oxtmyicKtrXRzKWpwV68YNtN1CYVB_on8ja7yur_nmjzDccGBUW798UE_24lVbNVK98ne76a-zqB2oQKgDHwtHBiFXJsUox4ZZic9f4xwXUbIKFMOrumRm9gENuwCvWB2um1PWHMVjSEv7LuDszbRWBcTcf4D_46Kqhr7ckZ2WltjSZtZQOcVLy8SArwCiOSin9o9TGkfiH', '青花匠人', '中级', '60分钟', 345, 2341),
('敦煌壁画临摹', '详细讲解敦煌壁画的临摹方法', 'https://lh3.googleusercontent.com/aida-public/AB6AXuCv7AyEEUS6ytoIcutN1beope_IXiPHNjXFmvWa8Hac87Z0ySblFc7I6StjPsXLuIoq03IA7BBHV_pr_IhTL4sE9W918T_jKx6_WrxuekyDz1f7vRy7GB1zChruCag5DZ8biIksfmAhvLx5DdyIuRoAM4HJIkr1Wfjweb-ZT0MKPmkdXgDfISwCfb5rtIkGyUtuCn-O7RGJz1Wwos1mWiq7q5bGG-CueGyXO6kX0PlRGEC0Rbd68czWjdTfcnypiuskYn8rkUR4YwO3', '敦煌学徒', '高级', '90分钟', 567, 4532);

INSERT INTO learn_knowledge (title, description, image_url, content, category, author, likes) VALUES
('三兔共耳纹的由来', '探索敦煌莫高窟三兔共耳纹的历史渊源', 'https://lh3.googleusercontent.com/aida-public/AB6AXuCv7AyEEUS6ytoIcutN1beope_IXiPHNjXFmvWa8Hac87Z0ySblFc7I6StjPsXLuIoq03IA7BBHV_pr_IhTL4sE9W918T_jKx6_WrxuekyDz1f7vRy7GB1zChruCag5DZ8biIksfmAhvLx5DdyIuRoAM4HJIkr1Wfjweb-ZT0MKPmkdXgDfISwCfb5rtIkGyUtuCn-O7RGJz1Wwos1mWiq7q5bGG-CueGyXO6kX0PlRGEC0Rbd68czWjdTfcnypiuskYn8rkUR4YwO3', '三兔共耳纹是敦煌莫高窟隋代藻井的经典纹样...', '纹样历史', '敦煌研究院', 892),
('中国传统色彩文化', '解读中国传统色彩的象征意义', 'https://lh3.googleusercontent.com/aida-public/AB6AXuB_VGb0NpQ4N94NWOT-k4zAqIWB9L2rzLAXS9kfam40l5QEBbFCORRnNqWLN6Aq-M0aF3HQ5UxNWPj62cb1aFL6hJlmrBsFnFMQ3HNIn7UjOu96PFIVyExHvZAeSYQwKXjb7zl4HWou3j8njaFxrK1bGoBlooZUD_9dsm1P6UOuaUm80VFbV2seKKaHBBoLUvR8bsusfMLqP3jWKuTE4C7EmosQx3ymoqqO8Yf14OGxhhON7_A5_rRA0hU89Gtp2NDgTBfPJ58zMR9_', '中国传统色彩有着深厚的文化内涵...', '色彩文化', '非遗传承人', 1234);