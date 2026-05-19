-- 观纹传统纹样数据表
-- 创建时间: 2026-04-28

CREATE TABLE IF NOT EXISTS traditional_patterns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT,
  dynasty TEXT,
  location TEXT,
  description TEXT,
  history TEXT,
  origin TEXT,
  meaning TEXT,
  art_features TEXT,
  application TEXT,
  image_url TEXT,
  line_art_url TEXT,
  colors JSONB DEFAULT '[]'::jsonb,
  materials TEXT[] DEFAULT '{}',
  technique TEXT,
  layout TEXT DEFAULT '单独纹样',
  is_featured BOOLEAN DEFAULT false,
  is_collection BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_patterns_category ON traditional_patterns(category);
CREATE INDEX idx_patterns_dynasty ON traditional_patterns(dynasty);
CREATE INDEX idx_patterns_featured ON traditional_patterns(is_featured) WHERE is_featured = true;

-- RLS策略
ALTER TABLE traditional_patterns ENABLE ROW LEVEL SECURITY;
CREATE POLICY "patterns are viewable by everyone" ON traditional_patterns FOR SELECT USING (true);

-- 插入示例数据（敦煌三兔共耳纹）
INSERT INTO traditional_patterns (
  title, category, dynasty, location, description, history, origin, meaning, art_features, application,
  image_url, colors, materials, technique, layout, is_featured
) VALUES (
  '敦煌三兔共耳纹', '敦煌', '隋代', '莫高窟第407窟',
  '选自莫高窟第407窟，隋代藻井典型构象。三只兔子首尾相接，共用三只耳朵，呈旋涡状奔跑，象征万物循环、生生不息。',
  '三兔纹是丝绸之路上跨文化交流的见证，在波斯、埃及、英国等地的宗教建筑中均有发现。莫高窟的三兔纹以其精巧的构图和鲜艳的矿物颜料著称。',
  '三兔纹源于古代波斯地区，随丝绸之路传入中国，在隋代达到艺术巅峰。',
  '象征万物循环、生生不息，代表吉祥如意、好运连连。',
  '构图精巧、线条流畅、色彩鲜艳，采用对称构图，三兔共用三耳形成完美圆形，展现了中国传统美学的高超技艺。',
  '常用于藻井装饰、壁画边饰、织物印花等，可应用于建筑装饰、瓷器彩绘、织锦图案等。',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuCv7AyEEUS6ytoIcutN1beope_IXiPHNjXFmvWa8Hac87Z0ySblFc7I6StjPsXLuIoq03IA7BBHV_pr_IhTL4sE9W918T_jKx6_WrxuekyDz1f7vRy7GB1zChruCag5DZ8biIksfmAhvLx5DdyIuRoAM4HJIkr1Wfjweb-ZT0MKPmkdXgDfISwCfb5rtIkGyUtuCn-O7RGJz1Wwos1mWiq7q5bGG-CueGyXO6kX0PlRGEC0Rbd68czWjdTfcnypiuskYn8rkUR4YwO3',
  '[{"name":"赭石","hex":"#8B4513"},{"name":"石青","hex":"#2552CA"},{"name":"米白","hex":"#FBFBE2"},{"name":"胭脂","hex":"#850526"}]'::jsonb,
  ARRAY['矿物颜料', '石绿', '金箔'], '绘画', '对称式', true
);

-- 插入傩面祥云纹
INSERT INTO traditional_patterns (
  title, category, dynasty, location, description, history, origin, meaning, art_features, application,
  image_url, colors, materials, technique, layout, is_featured
) VALUES (
  '傩面祥云纹', '傩面', '清代', '江西南丰',
  '傩面纹样是中国传统非物质文化遗产中极具代表性的视觉符号。它不仅是一种装饰，更承载着古代先民驱邪避灾、祈求丰年的原始信仰。',
  '起源于上古时期的"傩"祭仪式，随着封建王朝的更迭，傩文化逐渐从神庙走向民间艺术。此款"祥云傩面"融合了道教的云纹元素与地方民俗的彩绘技法。',
  '源于上古时期的驱邪纳吉仪式，在商周时期已形成完备的傩祭体系。',
  '驱邪避灾、祈求丰年、吉祥如意、镇宅辟邪。',
  '造型夸张、色��鲜艳、线条粗犷有力，融合了道教云纹与地方民俗特色，形成独特的艺术风格。',
  '主要用于傩戏面具、门神画、符咒等，可应用于节庆装饰、民间工艺品等。',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuB_VGb0NpQ4N94NWOT-k4zAqIWB9L2rzLAXS9kfam40l5QEBbFCORRnNqWLN6Aq-M0aF3HQ5UxNWPj62cb1aFL6hJlmrBsFnFMQ3HNIn7UjOu96PFIVyExHvZAeSYQwKXjb7zl4HWou3j8njaFxrK1bGoBlooZUD_9dsm1P6UOuaUm80VFbV2seKKaHBBoLUvR8bsusfMLqP3jWKuTE4C7EmosQx3ymoqqO8Yf14OGxhhON7_A5_rRA0hU89Gtp2NDgTBfPJ58zMR9_',
  '[{"name":"朱砂","hex":"#BA1A1A"},{"name":"玄色","hex":"#1B1D0E"},{"name":"藤黄","hex":"#FFC29F"}]'::jsonb,
  ARRAY['朱砂', '玄墨', '藤黄'], '彩绘', '放射式', true
);

-- 插入元青花缠枝牡丹纹
INSERT INTO traditional_patterns (
  title, category, dynasty, location, description, history, origin, meaning, art_features, application,
  image_url, colors, materials, technique, layout, is_featured
) VALUES (
  '元青花缠枝牡丹纹', '陶瓷', '元代', '景德镇',
  '线条流畅，构图严谨，展现了瓷器制作巅峰时期的审美风范。',
  '元青花以其硕大的器型、精美的绘画和进口的苏麻离青料而闻名。缠枝纹是其最常用的装饰手法之一。',
  '元代景德镇窑工将波斯藍釉技术与本地陶瓷工艺结合，创造出独特的青花瓷。',
  '富贵吉祥、繁荣昌盛、幸福美满。',
  '以进口苏麻离青为色，呈现出蓝釉白胎的独特美感，缠枝纹婉转流畅，层次分明，反映了元代工艺美术的高超水平。',
  '主要用于瓷器和装饰，可应用于餐具、茶具、装饰瓷等高端工艺品。',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAONalwlM4VPLTt7Pjyj_F6wqzm9XZrkXlKfFeLmu7aGj6mD3BZF3oBJ8iOjLMEV0-z-oxtmyicKtrXRzKWpwV68YNtN1CYVB_on8ja7yur_nmjzDccGBUW798UE_24lVbNVK98ne76a-zqB2oQKgDHwtHBiFXJsUox4ZZic9f4xwXUbIKFMOrumRm9gENuwCvWB2um1PWHMVjSEv7LuDszbRWBcTcf4D_46Kqhr7ckZ2WltjSZtZQOcVLy8SArwCiOSin9o9TGkfiH',
  '[{"name":"石青","hex":"#2552CA"},{"name":"米白","hex":"#FBFBE2"}]'::jsonb,
  ARRAY['苏麻离青', '高岭土'], '青花', '连续式', true
);

-- 插入吉祥纹龙凤呈祥
INSERT INTO traditional_patterns (
  title, category, dynasty, location, description, history, origin, meaning, art_features, application,
  image_url, colors, materials, technique, layout, is_featured
) VALUES (
  '吉祥纹龙凤呈祥', '吉祥', '清代', '宫廷纹饰',
  '龙凤呈祥是中国传统吉祥图案，象征喜庆、祥瑞。龙腾凤舞，寓意国泰民安、天下太平。',
  '龙凤纹样起源远古，是中华民族的图腾崇拜。进入封建社会后，龙成为帝王象征，凤为皇后象征。龙凤呈祥图案寓意婚姻美满、天下太平。',
  '龙凤文化源于远古先民的图腾崇拜，历经数千年发展，在清代达到艺术巅峰。',
  '龙腾凤舞、吉祥如意、婚姻美满、天下太平。',
  '造型庄重、线条流畅、色彩鲜艳，采用对称构图，龙凤相对腾飞，寓意美好吉祥。',
  '主要用于宫廷装饰、婚礼用品、年画等，可应用于建筑彩绘、瓷器装饰、织锦等。',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuCcCGk6tOrJv-Nu950qtmO75PUbKCFKA0N1AwQIgi67Zw7DhhqPHzXgW8xrSxWqOoO7PwLRDlg0Hjm54_SO-BAmdQ8D0r_eubFTKh8LbL0bLRrFTqqKBKTr6lAmkt8ZRZQFbYuKtmJBrPNQQFATua94ldtXN8B79uWHxi4xKSnmPVfKlPD1IR-QnGUc-humcsz8TbviCShwo3m3KmCpjhoa7f0ocDIuYc1C-PAMVQD8U2pahnq-1sH2dE2yC1pCiTqscNbw6TQRfnO2',
  '[{"name":"金黄","hex":"#FFD700"},{"name":"朱红","hex":"#FF4C00"},{"name":"丹红","hex":"#E34234"}]'::jsonb,
  ARRAY['金箔', '朱砂', '丹青'], '描金', '对称式', true
);

-- 插入剪纸喜鹊登枝
INSERT INTO traditional_patterns (
  title, category, dynasty, location, description, history, origin, meaning, art_features, application,
  image_url, colors, materials, technique, layout, is_featured
) VALUES (
  '剪纸喜鹊登枝', '剪纸', '现代', '北方民间',
  '剪纸是中国民间传统艺术，喜鹊登枝寓意喜事临门、吉祥如意。',
  '剪纸起源汉代，唐宋时期普及民间。喜鹊登枝是传统剪纸题材，寓意喜事到来、富贵盈门。',
  '源于唐代民间剪纸艺术，历经宋元明清发展，形成独特的民间艺术风格。',
  '喜事临门、吉祥如意、富贵盈门、好事连连。',
  '造型生动、线条纤细、构图精巧，采用对称构图，喜鹊登枝形象生动，寓意美好。',
  '主要用于节庆装饰、窗花、喜字等，可应用于春节装饰、婚庆用品、民间工艺品等。',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDCwK1Y9PU6O7aStgb3VqreFg2hikBsbnL8V8rUbldnKtXcbFrfkfixU1cNpgRozI_UZ-LC9LiYWbUI3qTNHlP-9DVbn7coiqZ-fRnifYcCX4AeXnO-1fAZMPnXN6zI729jeXV0UsQU54MvA7ZbtRfnWBwB_7JFGuyL6aN5XcIxh2m4B7mdTuhhMtqSaBhWnNOleYKzEjBKYPdAuZkM9ZL7rRQyFZyNWaQG8M-7KA4-duFHIQcHVqWbAjqM91T6BDgwM9Kf_WkkKXOu',
  '[{"name":"大红","hex":"#FF0000"},{"name":"金纸","hex":"#FFD700"}]'::jsonb,
  ARRAY['红纸', '金箔'], '剪刻', '单独纹样', true
);