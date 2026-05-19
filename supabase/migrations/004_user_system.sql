-- 用户 profiles 表
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  nickname TEXT,
  avatar_url TEXT,
  bio TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(id)
);

-- 用户设置表
CREATE TABLE IF NOT EXISTS user_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  theme TEXT DEFAULT 'system' CHECK (theme IN ('light', 'dark', 'system')),
  font_size TEXT DEFAULT 'medium' CHECK (font_size IN ('small', 'medium', 'large')),
  color_scheme TEXT DEFAULT 'default' CHECK (color_scheme IN ('default', 'warm', 'cool')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- RLS 策略
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;

-- user_profiles: 用户只能查看和修改自己的资料
CREATE POLICY "users can view own profile" ON user_profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "users can update own profile" ON user_profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "users can insert own profile" ON user_profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- user_settings: 用户只能查看和修改自己的设置
CREATE POLICY "users can view own settings" ON user_settings FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "users can update own settings" ON user_settings FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "users can insert own settings" ON user_settings FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 自动创建 user_profile 的触发器（当新用户注册时）
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email, nickname)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'nickname');
  INSERT INTO public.user_settings (user_id)
  VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 创建或替换触发器
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();