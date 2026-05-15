// EduShare API Client
import type { User, Resource, Category, StudyGroup, GroupMessage, Notification, DashboardStats, AdminDashboardData, Pagination, SavedResource } from '@/types';

const API_BASE = '/api';

class ApiClient {
  private token: string | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('edushare_token');
    }
  }

  setToken(token: string | null) {
    this.token = token;
    if (typeof window !== 'undefined') {
      if (token) {
        localStorage.setItem('edushare_token', token);
      } else {
        localStorage.removeItem('edushare_token');
      }
    }
  }

  getToken() {
    return this.token;
  }

  private headers(contentType?: string): Record<string, string> {
    const headers: Record<string, string> = {};
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    if (contentType) {
      headers['Content-Type'] = contentType;
    }
    return headers;
  }

  private async request<T>(path: string, options?: RequestInit): Promise<T> {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        ...this.headers(),
        ...options?.headers,
      },
    });

    if (!res.ok) {
      const error = await res.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || `HTTP ${res.status}`);
    }

    return res.json();
  }

  // Auth
  async login(email: string, password: string) {
    const res = await this.request<{ data: { token: string; user: User } }>('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = res.data || res;
    this.setToken(data.token);
    return data as { token: string; user: User };
  }

  async register(username: string, email: string, password: string, fullName: string) {
    const res = await this.request<{ data: { token: string; user: User } }>('/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password, fullName }),
    });
    const data = res.data || res;
    this.setToken(data.token);
    return data as { token: string; user: User };
  }

  async getMe() {
    const res = await this.request<{ data: { user: User } }>('/auth/me');
    return (res.data || res) as { user: User };
  }

  async updateProfile(data: { fullName?: string; bio?: string; email?: string }) {
    const res = await this.request<{ data: { user: User } }>('/auth/me', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return (res.data || res) as { user: User };
  }

  // Resources
  async getResources(params?: Record<string, string | number>) {
    const query = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([k, v]) => query.set(k, String(v)));
    }
    const res = await this.request<{ data: Resource[]; pagination: Pagination } & Record<string, unknown>>(`/resources?${query}`);
    // API returns { data: resources[], pagination: {...} }
    const resources = (res.data || res) as unknown as Resource[];
    const pagination = (res.pagination || {}) as Pagination;
    // Also fetch categories separately if needed
    return { resources, pagination, categories: [] as Category[] };
  }

  async getResource(id: number) {
    const res = await this.request<{ data: Resource }>(`/resources/${id}`);
    return (res.data || res) as Resource;
  }

  async uploadResource(formData: FormData) {
    const res = await fetch(`${API_BASE}/resources`, {
      method: 'POST',
      headers: this.headers(),
      body: formData,
    });
    if (!res.ok) {
      const error = await res.json().catch(() => ({ error: 'Upload failed' }));
      throw new Error(error.error || 'Upload failed');
    }
    const json = await res.json();
    return json.data !== undefined ? json.data : json;
  }

  async rateResource(id: number, rating: number, review?: string) {
    return this.request(`/resources/${id}/rate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rating, review }),
    });
  }

  async downloadResource(id: number) {
    return this.request(`/resources/${id}/download`, { method: 'POST' });
  }

  async deleteResource(id: number) {
    return this.request(`/resources/${id}`, { method: 'DELETE' });
  }

  async getResourceStats() {
    return this.request('/resources/stats');
  }

  // Users
  async getDashboard() {
    const res = await this.request<{ data: Record<string, unknown> }>('/users/dashboard');
    const data = (res.data || res) as Record<string, unknown>;
    return data as unknown as { stats: DashboardStats; recentUploads: Resource[]; recentNotifications: Notification[] };
  }

  async getSavedResources() {
    const res = await this.request<{ data: SavedResource[] }>('/users/saved');
    return (res.data || res) as unknown as SavedResource[];
  }

  async saveResource(resourceId: number, folderName?: string) {
    return this.request('/users/saved', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resourceId, folderName: folderName || 'Default' }),
    });
  }

  async unsaveResource(resourceId: number) {
    return this.request(`/users/saved/${resourceId}`, { method: 'DELETE' });
  }

  // Groups
  async getGroups(scope: 'my' | 'public' = 'my') {
    const res = await this.request<{ data: StudyGroup[] }>(`/groups?scope=${scope}`);
    return (res.data || res) as unknown as StudyGroup[];
  }

  async getGroup(id: number) {
    return this.request<StudyGroup>(`/groups/${id}`);
  }

  async createGroup(data: { name: string; description?: string; isPrivate?: boolean; maxMembers?: number }) {
    return this.request('/groups', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  }

  async joinGroup(id: number, inviteCode?: string) {
    return this.request(`/groups/${id}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ inviteCode }),
    });
  }

  async leaveGroup(id: number) {
    return this.request(`/groups/${id}/leave`, { method: 'POST' });
  }

  async getMessages(groupId: number) {
    return this.request<GroupMessage[]>(`/groups/${groupId}/messages`);
  }

  async sendMessage(groupId: number, message: string) {
    return this.request(`/groups/${groupId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
    });
  }

  // Admin
  async getAdminDashboard() {
    const res = await this.request<{ data: AdminDashboardData }>('/admin/dashboard');
    return (res.data || res) as AdminDashboardData;
  }

  async getAdminResources(status?: string) {
    const query = status ? `?status=${status}` : '';
    const res = await this.request<{ data: Resource[] }>(`/admin/resources${query}`);
    return (res.data || res) as unknown as Resource[];
  }

  async approveResource(id: number) {
    return this.request(`/admin/resources/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'approve' }),
    });
  }

  async rejectResource(id: number) {
    return this.request(`/admin/resources/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'reject' }),
    });
  }

  async getAdminUsers() {
    const res = await this.request<{ data: User[] }>('/admin/users');
    return (res.data || res) as unknown as User[];
  }

  async toggleUserBan(id: number) {
    return this.request(`/admin/users/${id}`, { method: 'PUT' });
  }

  // Notifications
  async getNotifications() {
    const res = await this.request<{ data: Notification[]; unreadCount: number }>('/notifications');
    const notifications = (res.data || res) as unknown as Notification[];
    return { notifications, unreadCount: res.unreadCount || 0 };
  }

  async markNotificationRead(id: number) {
    return this.request(`/notifications/${id}`, { method: 'PUT' });
  }

  // Categories
  async getCategories() {
    const res = await this.request<{ data: Category[] }>('/categories');
    return (res.data || res) as unknown as Category[];
  }

  // AI
  async aiSearch(query: string) {
    return this.request('/ai/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    });
  }

  async aiRecommend() {
    return this.request('/ai/recommend');
  }
}

export const api = new ApiClient();
