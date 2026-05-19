import { createClient } from '@supabase/supabase-js';
import type { TraditionalPattern } from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Database {
  public: {
    Tables: {
      categories: {
        Row: {
          id: string;
          name: string;
          icon: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          icon: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          icon?: string;
          created_at?: string;
        };
      };
      patterns: {
        Row: {
          id: string;
          category_id: string | null;
          title: string;
          dynasty: string | null;
          location: string | null;
          description: string | null;
          history: string | null;
          image_url: string | null;
          is_featured: boolean | null;
          created_at: string;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          category_id?: string | null;
          title: string;
          dynasty?: string | null;
          location?: string | null;
          description?: string | null;
          history?: string | null;
          image_url?: string | null;
          is_featured?: boolean | null;
          created_at?: string;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          category_id?: string | null;
          title?: string;
          dynasty?: string | null;
          location?: string | null;
          description?: string | null;
          history?: string | null;
          image_url?: string | null;
          is_featured?: boolean | null;
          created_at?: string;
          updated_at?: string | null;
        };
      };
      pattern_colors: {
        Row: {
          id: string;
          pattern_id: string;
          name: string;
          hex: string;
        };
        Insert: {
          id?: string;
          pattern_id: string;
          name: string;
          hex: string;
        };
        Update: {
          id?: string;
          pattern_id?: string;
          name?: string;
          hex?: string;
        };
      };
      user_favorites: {
        Row: {
          id: string;
          user_id: string;
          pattern_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          pattern_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          pattern_id?: string;
          created_at?: string;
        };
      };
      user_patterns: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          image_url: string;
          category_id: string | null;
          is_public: boolean | null;
          created_at: string;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          image_url: string;
          category_id?: string | null;
          is_public?: boolean | null;
          created_at?: string;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          image_url?: string;
          category_id?: string | null;
          is_public?: boolean | null;
          created_at?: string;
          updated_at?: string | null;
        };
      };
    };
  };
};

export type Category = Database['public']['Tables']['categories']['Row'];
export type Pattern = Database['public']['Tables']['patterns']['Row'];
export type PatternColor = Database['public']['Tables']['pattern_colors']['Row'];
export type UserFavorite = Database['public']['Tables']['user_favorites']['Row'];
export type UserPattern = Database['public']['Tables']['user_patterns']['Row'];

export type UserProfile = {
  id: string;
  email: string;
  nickname: string | null;
  avatar_url: string | null;
  bio: string | null;
  gender: string | null;
  birthday: string | null;
  privacy_gender: boolean;
  privacy_birthday: boolean;
  privacy_bio: boolean;
  created_at: string;
  updated_at?: string;
};

export type UserSettings = {
  id: string;
  user_id: string;
  theme: 'light' | 'dark' | 'system';
  font_size: 'small' | 'medium' | 'large';
  color_scheme: 'default' | 'warm' | 'cool';
};

export type User = {
  id: string;
  email: string;
};

export async function getCurrentUser(): Promise<User | null> {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return null;
  return { id: user.id, email: user.email || '' };
}

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', userId)
    .single();
  if (error || !data) return null;
  return data as UserProfile;
}

export async function updateUserProfile(userId: string, updates: Partial<UserProfile>): Promise<void> {
  await supabase
    .from('user_profiles')
    .update(updates)
    .eq('id', userId);
}

export async function getUserSettings(userId: string): Promise<UserSettings | null> {
  const { data, error } = await supabase
    .from('user_settings')
    .select('*')
    .eq('user_id', userId)
    .single();
  if (error || !data) return null;
  return data as UserSettings;
}

export async function updateUserSettings(userId: string, updates: Partial<UserSettings>): Promise<void> {
  await supabase
    .from('user_settings')
    .update(updates)
    .eq('user_id', userId);
}

export async function signUp(email: string, password: string): Promise<{ error: Error | null }> {
  const { error } = await supabase.auth.signUp({ email, password });
  return { error };
}

export async function signIn(email: string, password: string): Promise<{ error: Error | null }> {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  return { error };
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
}

export async function fetchPatterns(options?: {
  limit?: number;
  offset?: number;
  category?: string;
  featured?: boolean;
}): Promise<TraditionalPattern[]> {
  let query = supabase
    .from('traditional_patterns')
    .select('*')
    .order('created_at', { ascending: false });

  if (options?.category) {
    query = query.eq('category', options.category);
  }
  if (options?.featured) {
    query = query.eq('is_featured', true);
  }
  if (options?.limit) {
    query = query.limit(options.limit);
  }
  if (options?.offset) {
    query = query.range(options.offset, options.offset + (options.limit || 20) - 1);
  }

  const { data, error } = await query;
  if (error) {
    console.error('Error fetching patterns:', error);
    return [];
  }
  return data as TraditionalPattern[];
}

export async function searchPatterns(searchQuery: string, filters?: {
  category?: string[];
  dynasty?: string[];
}): Promise<TraditionalPattern[]> {
  let query = supabase
    .from('traditional_patterns')
    .select('*')
    .or(`title.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%`);

  if (filters?.category && filters.category.length > 0) {
    query = query.in('category', filters.category);
  }
  if (filters?.dynasty && filters.dynasty.length > 0) {
    query = query.in('dynasty', filters.dynasty);
  }

  const { data, error } = await query;
  if (error) {
    console.error('Error searching patterns:', error);
    return [];
  }
  return data as TraditionalPattern[];
}

export async function fetchPatternById(id: string): Promise<TraditionalPattern | null> {
  const { data, error } = await supabase
    .from('traditional_patterns')
    .select('*')
    .eq('id', id)
    .single();
  if (error || !data) return null;
  return data as TraditionalPattern;
}

export async function toggleFavorite(patternId: string, userId: string): Promise<void> {
  const { data: existing } = await supabase
    .from('user_favorites')
    .select('*')
    .eq('user_id', userId)
    .eq('pattern_id', patternId)
    .single();

  if (existing) {
    await supabase
      .from('user_favorites')
      .delete()
      .eq('user_id', userId)
      .eq('pattern_id', patternId);
  } else {
    await supabase
      .from('user_favorites')
      .insert({ user_id: userId, pattern_id: patternId });
  }
}

export interface LikedWork {
  id: string;
  work_id: string;
  created_at: string;
}

export interface CollectedWork {
  id: string;
  work_id: string;
  created_at: string;
}

export async function getUserLikedWorks(userId: string): Promise<any[]> {
  const { data: likes } = await supabase
    .from('learn_likes')
    .select('work_id')
    .eq('user_id', userId);
  
  if (!likes || likes.length === 0) return [];
  
  const workIds = likes.map(l => l.work_id);
  const { data: works } = await supabase
    .from('learn_works')
    .select('*')
    .in('id', workIds);
  
  return works || [];
}

export async function getUserCollectedWorks(userId: string): Promise<any[]> {
  const { data: collections } = await supabase
    .from('learn_collections')
    .select('work_id')
    .eq('user_id', userId);
  
  if (!collections || collections.length === 0) return [];
  
  const workIds = collections.map(c => c.work_id);
  const { data: works } = await supabase
    .from('learn_works')
    .select('*')
    .in('id', workIds);
  
  return works || [];
}

export interface UserArtwork {
  id: string;
  user_id: string;
  title: string;
  image_url: string;
  description: string | null;
  tags: string[];
  canvas_data: string | null;
  created_at: string;
}

export async function getUserArtworks(userId: string): Promise<UserArtwork[]> {
  const { data, error } = await supabase
    .from('user_artworks')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  
  if (error) {
    console.error('Error fetching artworks:', error);
    return [];
  }
  
  return data as UserArtwork[];
}

export async function saveArtwork(
  userId: string,
  title: string,
  imageUrl: string,
  description?: string,
  tags?: string[],
  canvasData?: string
): Promise<{ id: string; error: Error | null }> {
  const { data, error } = await supabase
    .from('user_artworks')
    .insert({
      user_id: userId,
      title: title || `纹样作品 ${new Date().toLocaleDateString()}`,
      image_url: imageUrl,
      description: description || null,
      tags: tags || [],
      canvas_data: canvasData || null,
    })
    .select()
    .single();
  
  if (error) {
    return { id: '', error };
  }
  
  return { id: data?.id || '', error: null };
}

export async function deleteArtwork(artworkId: string): Promise<void> {
  const { data: artwork } = await supabase
    .from('user_artworks')
    .select('image_url')
    .eq('id', artworkId)
    .single();
  
  if (artwork?.image_url) {
    const urlParts = artwork.image_url.split('/');
    const fileName = urlParts[urlParts.length - 1];
    if (fileName) {
      await supabase.storage.from('artworks').remove([fileName]);
    }
  }
  
  await supabase
    .from('user_artworks')
    .delete()
    .eq('id', artworkId);
}