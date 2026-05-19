import { supabase } from './supabase';

export interface AdminUser {
  id: string;
  email: string;
  nickname: string | null;
  avatar_url: string | null;
  bio: string | null;
  status: 'pending' | 'active' | 'banned';
  role: 'user' | 'admin';
  created_at: string;
}

export interface AdminWork {
  id: string;
  title: string;
  image_url: string;
  description: string;
  category: string;
  user_id: string;
  user_nickname: string;
  status: 'pending' | 'approved' | 'rejected' | 'offline';
  reject_reason: string | null;
  likes: number;
  views: number;
  created_at: string;
}

export interface AdminComment {
  id: string;
  content: string;
  work_id: string;
  work_title: string;
  user_id: string;
  user_nickname: string;
  status: 'pending' | 'approved' | 'deleted';
  created_at: string;
}

export interface AuditLog {
  id: string;
  admin_id: string;
  admin_email: string;
  action: string;
  target_type: string;
  target_id: string;
  detail: string;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  sort_order: number;
}

export interface Tag {
  id: string;
  name: string;
  usage_count: number;
}

export interface DashboardStats {
  totalUsers: number;
  pendingUsers: number;
  activeUsers: number;
  bannedUsers: number;
  totalWorks: number;
  pendingWorks: number;
  offlineWorks: number;
  totalComments: number;
  pendingComments: number;
  weeklyViolations: { works: number; comments: number; bans: number };
}

// ============== Auth ==============
export async function adminLogin(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { data: null, error: { message: '邮箱或密码错误' } as any };

  // Try to get profile - use select('*') to see all columns
  let { data: profile } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', data.user.id)
    .maybeSingle();

  // If profile doesn't exist, create it with 'user' role
  if (!profile) {
    await supabase
      .from('user_profiles')
      .upsert(
        { id: data.user.id, email: data.user.email, role: 'user', status: 'active' },
        { onConflict: 'id' }
      );
    profile = { role: 'user', status: 'active' } as any;
    
    // Try fetching again in case the user was recently set as admin
    const { data: refreshed } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', data.user.id)
      .maybeSingle();
    if (refreshed) profile = refreshed;
  }

  // Check if admin - support both 'role' and 'is_admin' fields
  const isAdmin = 
    (profile as any).role === 'admin' || 
    (profile as any).is_admin === true;

  if (!isAdmin) {
    await supabase.auth.signOut();
    return { data: null, error: { message: '无管理员权限' } as any };
  }

  return { data, error: null };
}

export async function adminLogout() {
  await supabase.auth.signOut();
}

export async function checkAdmin() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;
  
  let { data } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();
  
  // If profile doesn't exist, create with admin role for the target email
  if (!data) {
    const { error } = await supabase
      .from('user_profiles')
      .upsert(
        { id: user.id, email: user.email, role: 'user', status: 'active' },
        { onConflict: 'id' }
      );
    if (!error) {
      data = { role: 'user' } as any;
    }
  }

  return data ? (data as any).role === 'admin' || (data as any).is_admin === true : false;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const [
    { count: totalUsers },
    { count: pendingUsers },
    { count: activeUsers },
    { count: bannedUsers },
    { count: totalWorks },
    { count: pendingWorks },
    { count: offlineWorks },
    { count: totalComments },
    { count: pendingComments },
    { count: weeklyNewUsers },
    { data: recentUserTrend },
  ] = await Promise.all([
    supabase.from('user_profiles').select('*', { count: 'exact', head: true }),
    supabase.from('user_profiles').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('user_profiles').select('*', { count: 'exact', head: true }).eq('status', 'active'),
    supabase.from('user_profiles').select('*', { count: 'exact', head: true }).eq('status', 'banned'),
    supabase.from('learn_works').select('*', { count: 'exact', head: true }),
    supabase.from('learn_works').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('learn_works').select('*', { count: 'exact', head: true }).eq('status', 'offline'),
    supabase.from('comments').select('*', { count: 'exact', head: true }),
    supabase.from('comments').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('user_profiles').select('*', { count: 'exact', head: true }).gte('created_at', weekAgo),
    supabase.from('user_profiles').select('created_at').gte('created_at', weekAgo).order('created_at'),
  ]);

  return {
    totalUsers: totalUsers || 0,
    pendingUsers: pendingUsers || 0,
    activeUsers: activeUsers || 0,
    bannedUsers: bannedUsers || 0,
    totalWorks: totalWorks || 0,
    pendingWorks: pendingWorks || 0,
    offlineWorks: offlineWorks || 0,
    totalComments: totalComments || 0,
    pendingComments: pendingComments || 0,
    weeklyViolations: { works: 0, comments: 0, bans: 0 },
  };
}

export async function getWeeklyTrend(days: number = 7) {
  const result: { date: string; count: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const start = new Date(d.getFullYear(), d.getMonth(), d.getDate()).toISOString();
    const end = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).toISOString();
    const { count } = await supabase
      .from('user_profiles').select('*', { count: 'exact', head: true })
      .gte('created_at', start).lt('created_at', end);
    result.push({ date: d.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' }), count: count || 0 });
  }
  return result;
}

// ============== Users ==============
export async function getUsers(params: { status?: string; search?: string; page: number; limit: number }) {
  let query = supabase.from('user_profiles').select('*');
  if (params.status && params.status !== 'all') query = query.eq('status', params.status);
  if (params.search) query = query.or(`nickname.ilike.%${params.search}%,email.ilike.%${params.search}%`);
  query = query.range((params.page - 1) * params.limit, params.page * params.limit - 1).order('created_at', { ascending: false });
  const { data, count } = await query;
  return { data: (data || []) as AdminUser[], count: count || 0 };
}

export async function updateUserStatus(userId: string, status: string, reason?: string) {
  const { error } = await supabase.from('user_profiles').update({ status }).eq('id', userId);
  await addAuditLog(`update_user_status:${status}`, 'user', userId, reason || `设置用户状态为${status}`);
  return { error };
}

export async function batchUpdateUserStatus(userIds: string[], status: string) {
  const { error } = await supabase.from('user_profiles').update({ status }).in('id', userIds);
  return { error };
}

// ============== Works ==============
export async function getWorks(params: { status?: string; category?: string; search?: string; page: number; limit: number }) {
  let query = supabase.from('learn_works').select('*');
  if (params.status && params.status !== 'all') query = query.eq('status', params.status);
  if (params.category && params.category !== 'all') query = query.eq('category', params.category);
  if (params.search) query = query.or(`title.ilike.%${params.search}%,user_nickname.ilike.%${params.search}%`);
  query = query.range((params.page - 1) * params.limit, params.page * params.limit - 1).order('created_at', { ascending: false });
  const { data, count } = await query;
  return { data: (data || []) as AdminWork[], count: count || 0 };
}

export async function updateWorkStatus(workId: string, status: string, reason?: string) {
  const updates: any = { status };
  if (reason) updates.reject_reason = reason;
  const { error } = await supabase.from('learn_works').update(updates).eq('id', workId);
  return { error };
}

export async function batchUpdateWorkStatus(workIds: string[], status: string) {
  const { error } = await supabase.from('learn_works').update({ status }).in('id', workIds);
  return { error };
}

// ============== Comments ==============
export async function getComments(params: { status?: string; search?: string; page: number; limit: number }) {
  let query = supabase.from('comments').select('*');
  if (params.status && params.status !== 'all') query = query.eq('status', params.status);
  if (params.search) query = query.or(`content.ilike.%${params.search}%,user_nickname.ilike.%${params.search}%`);
  query = query.range((params.page - 1) * params.limit, params.page * params.limit - 1).order('created_at', { ascending: false });
  const { data, count } = await query;
  return { data: (data || []) as AdminComment[], count: count || 0 };
}

export async function deleteComment(commentId: string) {
  const { error } = await supabase.from('comments').update({ status: 'deleted' }).eq('id', commentId);
  return { error };
}

export async function approveComment(commentId: string) {
  const { error } = await supabase.from('comments').update({ status: 'approved' }).eq('id', commentId);
  return { error };
}

export async function rejectComment(commentId: string) {
  const { error } = await supabase.from('comments').update({ status: 'deleted' }).eq('id', commentId);
  return { error };
}

export async function batchDeleteComments(commentIds: string[]) {
  const { error } = await supabase.from('comments').update({ status: 'deleted' }).in('id', commentIds);
  return { error };
}

export async function batchApproveComments(commentIds: string[]) {
  const { error } = await supabase.from('comments').update({ status: 'approved' }).in('id', commentIds);
  return { error };
}

export async function getUserWorks(userId: string) {
  const { data } = await supabase.from('learn_works').select('*').eq('user_id', userId).limit(20);
  return data || [];
}

export async function getUserComments(userId: string) {
  const { data } = await supabase.from('comments').select('*').eq('user_id', userId).limit(20);
  return data || [];
}

export async function banUserComment(userId: string) {
  await addAuditLog('ban_user_comment', 'user', userId, '限制用户评论权限');
}

// ============== Categories & Tags ==============
export async function getCategories() {
  const { data } = await supabase.from('categories').select('*').order('sort_order');
  return (data || []) as Category[];
}

export async function saveCategory(cat: Partial<Category>) {
  if (cat.id) {
    return supabase.from('categories').update(cat).eq('id', cat.id);
  }
  return supabase.from('categories').insert(cat);
}

export async function deleteCategory(id: string) {
  return supabase.from('categories').delete().eq('id', id);
}

export async function getTags() {
  const { data } = await supabase.from('tags').select('*').order('usage_count', { ascending: false });
  return (data || []) as Tag[];
}

export async function saveTag(tag: Partial<Tag>) {
  if (tag.id) {
    return supabase.from('tags').update(tag).eq('id', tag.id);
  }
  return supabase.from('tags').insert(tag);
}

export async function deleteTag(id: string) {
  return supabase.from('tags').delete().eq('id', id);
}

// ============== Audit Log ==============
export async function addAuditLog(action: string, targetType: string, targetId: string, detail: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from('audit_logs').insert({
    admin_id: user.id,
    admin_email: user.email,
    action,
    target_type: targetType,
    target_id: targetId,
    detail,
  });
}

export async function getAuditLogs(page: number = 1, limit: number = 50) {
  const { data, count } = await supabase
    .from('audit_logs')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range((page - 1) * limit, page * limit - 1);
  return { data: (data || []) as AuditLog[], count: count || 0 };
}

// ============== Reports ==============
export async function getMonthlyReport(month: string) {
  const startDate = `${month}-01`;
  const endDate = new Date(new Date(startDate).getTime() + 32 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const { count: approvedWorks } = await supabase
    .from('learn_works').select('*', { count: 'exact', head: true })
    .gte('created_at', startDate).lt('created_at', endDate).eq('status', 'approved');
  
  const { count: rejectedWorks } = await supabase
    .from('learn_works').select('*', { count: 'exact', head: true })
    .gte('created_at', startDate).lt('created_at', endDate).eq('status', 'rejected');

  return { approvedWorks: approvedWorks || 0, rejectedWorks: rejectedWorks || 0, total: (approvedWorks || 0) + (rejectedWorks || 0) };
}