-- 观纹 Row Level Security 策略

-- 1. 启用 RLS
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE patterns ENABLE ROW LEVEL SECURITY;
ALTER TABLE pattern_colors ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_patterns ENABLE ROW LEVEL SECURITY;

-- 2. 公开可读策略
CREATE POLICY "public_read_categories" ON categories FOR SELECT USING (true);
CREATE POLICY "public_read_patterns" ON patterns FOR SELECT USING (true);
CREATE POLICY "public_read_colors" ON pattern_colors FOR SELECT USING (true);

-- 3. 用户收藏策略
CREATE POLICY "read_own_favorites" ON user_favorites FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "insert_own_favorites" ON user_favorites FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_favorites" ON user_favorites FOR DELETE USING (auth.uid() = user_id);

-- 4. 用户创作策略
CREATE POLICY "read_own_patterns" ON user_patterns FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "public_read_user_patterns" ON user_patterns FOR SELECT USING (is_public = true);
CREATE POLICY "insert_own_patterns" ON user_patterns FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_patterns" ON user_patterns FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "delete_own_patterns" ON user_patterns FOR DELETE USING (auth.uid() = user_id);