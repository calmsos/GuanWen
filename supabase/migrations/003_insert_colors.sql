-- 观纹颜色数据 - 安全版
-- 颜色表没有唯一约束问题后运行

-- 1. 敦煌三兔共耳纹的颜色
INSERT INTO pattern_colors (pattern_id, name, hex)
SELECT p.id, '赭石', '#8B4513' FROM patterns p WHERE p.title = '敦煌三兔共耳纹'
AND NOT EXISTS (SELECT 1 FROM pattern_colors pc WHERE pc.pattern_id = p.id AND pc.name = '赭石');

INSERT INTO pattern_colors (pattern_id, name, hex)
SELECT p.id, '石青', '#2552CA' FROM patterns p WHERE p.title = '敦煌三兔共耳纹'
AND NOT EXISTS (SELECT 1 FROM pattern_colors pc WHERE pc.pattern_id = p.id AND pc.name = '石青');

INSERT INTO pattern_colors (pattern_id, name, hex)
SELECT p.id, '米白', '#FBFBE2' FROM patterns p WHERE p.title = '敦煌三兔共耳纹'
AND NOT EXISTS (SELECT 1 FROM pattern_colors pc WHERE pc.pattern_id = p.id AND pc.name = '米白');

INSERT INTO pattern_colors (pattern_id, name, hex)
SELECT p.id, '胭脂', '#850526' FROM patterns p WHERE p.title = '敦煌三兔共耳纹'
AND NOT EXISTS (SELECT 1 FROM pattern_colors pc WHERE pc.pattern_id = p.id AND pc.name = '胭脂');

-- 2. 傩面祥云纹的颜色
INSERT INTO pattern_colors (pattern_id, name, hex)
SELECT p.id, '朱砂', '#BA1A1A' FROM patterns p WHERE p.title = '傩面祥云纹'
AND NOT EXISTS (SELECT 1 FROM pattern_colors pc WHERE pc.pattern_id = p.id AND pc.name = '朱砂');

INSERT INTO pattern_colors (pattern_id, name, hex)
SELECT p.id, '玄色', '#1B1D0E' FROM patterns p WHERE p.title = '傩面祥云纹'
AND NOT EXISTS (SELECT 1 FROM pattern_colors pc WHERE pc.pattern_id = p.id AND pc.name = '玄色');

INSERT INTO pattern_colors (pattern_id, name, hex)
SELECT p.id, '藤黄', '#FFC29F' FROM patterns p WHERE p.title = '傩面祥云纹'
AND NOT EXISTS (SELECT 1 FROM pattern_colors pc WHERE pc.pattern_id = p.id AND pc.name = '藤黄');

-- 3. 元青花缠枝牡丹纹的颜色
INSERT INTO pattern_colors (pattern_id, name, hex)
SELECT p.id, '石青', '#2552CA' FROM patterns p WHERE p.title = '元青花缠枝牡丹纹'
AND NOT EXISTS (SELECT 1 FROM pattern_colors pc WHERE pc.pattern_id = p.id AND pc.name = '石青');

INSERT INTO pattern_colors (pattern_id, name, hex)
SELECT p.id, '米白', '#FBFBE2' FROM patterns p WHERE p.title = '元青花缠枝牡丹纹'
AND NOT EXISTS (SELECT 1 FROM pattern_colors pc WHERE pc.pattern_id = p.id AND pc.name = '米白');