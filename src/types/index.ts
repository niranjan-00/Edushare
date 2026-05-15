// EduShare TypeScript Types

export interface User {
  id: number;
  username: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  bio: string;
  role: 'student' | 'admin' | 'moderator';
  isActive: boolean;
  isVerified: boolean;
  createdAt: string;
  lastLogin: string | null;
}

export interface Category {
  id: number;
  name: string;
  description: string | null;
  icon: string | null;
  color: string | null;
  resourceCount?: number;
}

export interface Resource {
  id: number;
  title: string;
  description: string | null;
  fileUrl: string;
  fileType: string;
  fileSize: number | null;
  thumbnailUrl: string | null;
  semester: string | null;
  subject: string | null;
  tags: string;
  status: 'pending' | 'approved' | 'rejected' | 'flagged';
  downloadCount: number;
  viewCount: number;
  ratingAvg: number;
  createdAt: string;
  categoryId: number | null;
  uploaderId: number;
  categoryName?: string;
  categoryColor?: string;
  uploaderName?: string;
  uploaderAvatar?: string;
}

export interface Rating {
  id: number;
  rating: number;
  review: string | null;
  createdAt: string;
  resourceId: number;
  userId: number;
}

export interface SavedResource {
  id: number;
  folderName: string;
  createdAt: string;
  userId: number;
  resourceId: number;
  resource?: Resource;
}

export interface StudyGroup {
  id: number;
  name: string;
  description: string | null;
  isPrivate: boolean;
  inviteCode: string | null;
  maxMembers: number;
  createdAt: string;
  createdById: number;
  creatorName?: string;
  memberCount?: number;
  isMember?: boolean;
  myRole?: string | null;
  members?: GroupMember[];
}

export interface GroupMember {
  id: number;
  role: string;
  joinedAt: string;
  groupId: number;
  userId: number;
  username?: string;
  fullName?: string;
  avatarUrl?: string;
}

export interface GroupMessage {
  id: number;
  message: string;
  messageType: 'text' | 'file' | 'system';
  fileUrl: string | null;
  createdAt: string;
  groupId: number;
  senderId: number;
  username?: string;
  avatarUrl?: string;
}

export interface Notification {
  id: number;
  type: string;
  title: string;
  message: string | null;
  referenceId: number | null;
  referenceType: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface AdminLog {
  id: number;
  action: string;
  targetType: string | null;
  targetId: number | null;
  details: string | null;
  createdAt: string;
  adminId: number;
  adminName?: string;
}

export interface DashboardStats {
  uploads: number;
  downloads: number;
  avgRating: number;
  groups: number;
  saved: number;
  unreadNotifications: number;
}

export interface AdminDashboardData {
  stats: {
    users: number;
    resources: number;
    pending: number;
    approved: number;
    downloads: number;
    groups: number;
  };
  recentActivity: AdminLog[];
  recentUsers: User[];
  typeDistribution: Record<string, number>;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export type AppView =
  | 'landing'
  | 'login'
  | 'register'
  | 'dashboard'
  | 'resources'
  | 'upload'
  | 'resource-detail'
  | 'groups'
  | 'group-detail'
  | 'saved'
  | 'profile'
  | 'admin'
  | 'ai-search'
  | 'notifications';
