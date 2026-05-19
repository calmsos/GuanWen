-- 观纹初始数据 - 安全版
-- 只运行一次，不要重复运行

-- 1. 插入分类
INSERT INTO categories (name, icon) VALUES 
  ('傩面', 'Theater'),
  ('敦煌', 'Cloud'),
  ('陶瓷', 'Flower2'),
  ('吉祥', 'Star'),
  ('剪纸', 'Scissors')
ON CONFLICT (name) DO NOTHING;

-- 2. 插入纹样（跳过已存在的）
INSERT INTO patterns (category_id, title, dynasty, location, description, history, image_url, is_featured)
SELECT c.id, '敦煌三兔共耳纹', '隋代', '莫高窟第407窟',
  '选自莫高窟第407窟，隋代藻井典型构象。三只兔子首尾相接，共用三只耳朵，呈旋涡状奔跑，象征万物循环、生生不息。',
  '三兔纹是丝绸之路上跨文化交流的见证。',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuCv7AyEEUS6ytoIcutN1beope_IXiPHNjXFmvWa8Hac87Z0ySblFc7I6StjPsXLuIoq03IA7BBHV_pr_IhTL4sE9W918T_jKx6_WrxuekyDz1f7vRy7GB1zChruCag5DZ8biIksfmAhvLx5DdyIuRoAM4HJIkr1Wfjweb-ZT0MKPmkdXgDfISwCfb5rtIkGyUtuCn-O7RGJz1Wwos1mWiq7q5bGG-CueGyXO6kX0PlRGEC0Rbd68czWjdTfcnypiuskYn8rkUR4YwO3',
  true
FROM categories c WHERE c.name = '敦煌'
AND NOT EXISTS (SELECT 1 FROM patterns WHERE title = '敦煌三兔共耳纹');

INSERT INTO patterns (category_id, title, dynasty, location, description, history, image_url, is_featured)
SELECT c.id, '傩面祥云纹', '清代', '江西南丰',
  '傩面纹样是中国传统非物质文化遗产中极具代表性的视觉符号。',
  '起源于上古时期的"傩"祭仪式。',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuB_VGb0NpQ4N94NWOT-k4zAqIWB9L2rzLAXS9kfam40l5QEBbFCORRnNqWLN6Aq-M0aF3HQ5UxNWPj62cb1aFL6hJlmrBsFnFMQ3HNIn7UjOu96PFIVyExHvZAeSYQwKXjb7zl4HWou3j8njaFxrK1bGoBlooZUD_9dsm1P6UOuaUm80VFbV2seKKaHBBoLUvR8bsusfMLqP3jWKuTE4C7EmosQx3ymoqqO8Yf14OGxhhON7_A5_rRA0hU89Gtp2NDgTBfPJ58zMR9_',
  true
FROM categories c WHERE c.name = '傩面'
AND NOT EXISTS (SELECT 1 FROM patterns WHERE title = '傩面祥云纹');

INSERT INTO patterns (category_id, title, dynasty, location, description, history, image_url, is_featured)
SELECT c.id, '元青花缠枝牡丹纹', '元代', '景德镇',
  '线条流畅，构图严谨，展现了瓷器制作巅峰时期的审美风范。',
  '元青花以其硕大的器型、精美的绘画和进口的苏麻离青料而闻名。',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAONalwlM4VPLTt7Pjyj_F6wqzm9XZrkXlKfFeLmu7aGj6mD3BZF3oBJ8iOjLMEV0-z-oxtmyicKtrXRzKWpwV68YNtN1CYVB_on8ja7yur_nmjzDccGBUW798UE_24lVbNVK98ne76a-zqB2oQKgDHwtHBiFXJsUox4ZZic9f4xwXUbIKFMOrumRm9gENuwCvWB2um1PWHMVjSEv7LuDszbRWBcTcf4D_46Kqhr7ckZ2WltjSZtZQOcVLy8SArwCiOSin9o9TGkfiH',
  true
FROM categories c WHERE c.name = '陶瓷'
AND NOT EXISTS (SELECT 1 FROM patterns WHERE title = '元青花缠枝牡丹纹');