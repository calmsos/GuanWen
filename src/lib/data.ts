import { supabase, Category, Pattern, PatternColor } from './supabase';

export async function getCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('name');
  
  if (error) throw error;
  return data || [];
}

export async function getPatterns(options?: {
  categoryId?: string;
  featured?: boolean;
}): Promise<Pattern[]> {
  let query = supabase.from('patterns').select('*');
  
  if (options?.categoryId) {
    query = query.eq('category_id', options.categoryId);
  }
  if (options?.featured) {
    query = query.eq('is_featured', true);
  }
  
  const { data, error } = await query.order('created_at', { ascending: false });
  
  if (error) throw error;
  return data || [];
}

export async function getPatternById(id: string): Promise<Pattern | null> {
  const { data, error } = await supabase
    .from('patterns')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) throw error;
  return data;
}

export async function getPatternColors(patternId: string): Promise<PatternColor[]> {
  const { data, error } = await supabase
    .from('pattern_colors')
    .select('*')
    .eq('pattern_id', patternId);
  
  if (error) throw error;
  return data || [];
}

export async function getFeaturedPatterns(): Promise<Pattern[]> {
  return getPatterns({ featured: true });
}