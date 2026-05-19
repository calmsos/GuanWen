export interface Pattern {
  id: string;
  title: string;
  category: string;
  dynasty: string;
  location: string;
  description: string;
  history: string;
  imageUrl: string;
  colors: ColorInfo[];
}

export interface ColorInfo {
  name: string;
  hex: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
}

export type ViewState = 'home' | 'detail' | 'editor' | 'learn' | 'profile' | 'editProfile' | 'myLikes' | 'myCollections' | 'myCreations' | 'admin';

export interface UserProfile {
  id: string;
  email: string;
  nickname: string | null;
  avatar_url: string | null;
  bio: string | null;
  created_at: string;
}

export interface UserSettings {
  id: string;
  user_id: string;
  theme: 'light' | 'dark' | 'system';
  font_size: 'small' | 'medium' | 'large';
  color_scheme: 'default' | 'warm' | 'cool';
}

export interface CanvasElement {
  id: string;
  type: 'shape' | 'path' | 'image' | 'text';
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  fill: string;
  stroke: string;
  strokeWidth: number;
  locked: boolean;
  visible: boolean;
  points?: { x: number; y: number }[];
  imageUrl?: string;
  shapeType?: 'circle' | 'rect' | 'polygon' | 'line' | 'curve';
  symmetry?: 'none' | 'horizontal' | 'vertical' | 'quad' | 'radial';
  layerId?: string;
}

export interface Layer {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
  elements: CanvasElement[];
  order: number;
}

export interface CanvasSettings {
  width: number;
  height: number;
  background: 'white' | 'transparent' | 'ricepaper' | 'custom';
  backgroundColor: string;
  zoom: number;
  panX: number;
  panY: number;
  showGrid: boolean;
  showGuides: boolean;
  gridSize: number;
}

export interface EditorHistory {
  elements: CanvasElement[];
  layers: Layer[];
  settings: CanvasSettings;
}

export type DrawingTool = 'select' | 'brush' | 'pen' | 'line' | 'circle' | 'rect' | 'polygon' | 'eraser' | 'fill';
export type SymmetryMode = 'none' | 'horizontal' | 'vertical' | 'quad' | 'radial';
export type PatternLayout = 'none' | 'circular' | '四方连续' | 'linear';

export interface TraditionalPattern {
  id: string;
  title: string;
  category: string;
  dynasty: string;
  location: string;
  description: string;
  history: string;
  origin: string;
  meaning: string;
  art_features: string;
  application: string;
  image_url: string;
  line_art_url: string | null;
  colors: ColorInfo[];
  materials: string[];
  technique: string;
  layout: string;
  is_featured: boolean;
  is_collection: boolean;
  created_at: string;
}

export interface FilterOptions {
  category: string[];
  dynasty: string[];
  technique: string[];
  colors: string[];
  layout: string[];
  search: string;
}

export interface PatternCardProps {
  pattern: TraditionalPattern;
  onSelect: (pattern: TraditionalPattern) => void;
  onFavorite: (patternId: string) => void;
  lazy?: boolean;
}

export interface FilterPanelProps {
  filters: FilterOptions;
  onChange: (filters: FilterOptions) => void;
  expanded: boolean;
  onToggle: () => void;
}

export interface LearningWork {
  id: string;
  title: string;
  description: string;
  image_url: string;
  author_id: string;
  author_nickname: string;
  author_avatar: string;
  category: string;
  tags: string[];
  likes_count: number;
  views_count: number;
  is_liked: boolean;
  is_collected: boolean;
  created_at: string;
}

export interface LearningTutorial {
  id: string;
  title: string;
  cover_image: string;
  author_id: string;
  author_nickname: string;
  author_avatar: string;
  description: string;
  steps: TutorialStep[];
  tags: string[];
  likes_count: number;
  views_count: number;
  is_liked: boolean;
  is_collected: boolean;
  created_at: string;
}

export interface TutorialStep {
  step_number: number;
  title: string;
  content: string;
  image_url: string | null;
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  cover_image: string;
  category: string;
  summary: string;
  content: string;
  tags: string[];
  views_count: number;
  created_at: string;
}

export type LearningTab = 'works' | 'tutorials' | 'knowledge' | 'featured';
export type LearningSort = 'hot' | 'newest' | 'popular';
