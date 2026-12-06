import type {
  Achievement,
  ActivityLog,
  AdminUser,
  Certification,
  ContactMessage,
  Education,
  Experience,
  Internship,
  LeadershipRole,
  MediaAsset,
  MediaCategory,
  PortfolioEvent,
  PortfolioPayload,
  Profile,
  Project,
  ProjectImage,
  PublishStatus,
  Skill,
  SocialLink,
  WebsiteSettings,
} from '../types/portfolio';

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '')
  .trim()
  .replace(/\/+$/, '');

export function apiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalized}`;
}

export function resolveAssetUrl(url: string | null | undefined): string {
  if (!url) return '';
  if (/^https?:\/\//i.test(url) || url.startsWith('data:')) return url;
  if (url.startsWith('/uploads/') && API_BASE_URL) {
    return `${API_BASE_URL}${url}`;
  }
  return url;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(apiUrl(path), {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detailMsg = Array.isArray(data.details)
      ? data.details.map((d: { field: string; message: string }) => `${d.field}: ${d.message}`).join('; ')
      : '';
    throw new Error(detailMsg || data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const publicApi = {
  getPortfolio: () => request<PortfolioPayload>('/api/public/portfolio'),
  getProjectBySlug: (slug: string) =>
    request<{ project: Project }>(`/api/public/projects/${encodeURIComponent(slug)}`),
  submitContact: (payload: {
    name: string;
    email: string;
    subject: string;
    message: string;
    website?: string;
    formLoadedAt?: number;
  }) =>
    request<{ message: string }>('/api/public/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const authApi = {
  login: (identifier: string, password: string) =>
    request<{ user: AdminUser }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    }),
  logout: () =>
    request<{ message: string }>('/api/admin/logout', { method: 'POST' }),
  me: () => request<{ user: AdminUser }>('/api/admin/me'),
  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ message: string }>('/api/admin/password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
};

export interface AdminOverview {
  counts: {
    projects: { published: number; draft: number; archived: number; total: number };
    skills: number;
    achievements: number;
    certifications: number;
    events: number;
    internships: number;
    messages: { unread: number; read: number; archived: number; total: number };
    mediaAssets: number;
  };
  recentLogs: ActivityLog[];
}

export const adminApi = {
  getOverview: () => request<AdminOverview>('/api/admin/overview'),
  getLogs: () => request<{ logs: ActivityLog[] }>('/api/admin/logs'),

  // Profile & Social Links
  getProfile: () =>
    request<{ profile: Profile; socialLinks: SocialLink[] }>('/api/admin/profile'),
  updateProfile: (payload: Partial<Profile>) =>
    request<{ profile: Profile }>('/api/admin/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  updateProfileMedia: (payload: {
    profile_image_url?: string | null;
    resume_url?: string | null;
  }) =>
    request<{ profile: Profile }>('/api/admin/profile/media', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  createSocialLink: (payload: Omit<SocialLink, 'id'>) =>
    request<{ socialLink: SocialLink }>('/api/admin/social-links', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateSocialLink: (id: number, payload: Omit<SocialLink, 'id'>) =>
    request<{ socialLink: SocialLink }>(`/api/admin/social-links/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteSocialLink: (id: number) =>
    request<{ deleted: boolean }>(`/api/admin/social-links/${id}`, {
      method: 'DELETE',
    }),

  // Settings
  getSettings: () => request<{ settings: WebsiteSettings }>('/api/admin/settings'),
  updateSettings: (payload: Partial<WebsiteSettings>) =>
    request<{ settings: WebsiteSettings }>('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  // Projects
  getProjects: () => request<{ projects: Project[] }>('/api/admin/projects'),
  createProject: (payload: Partial<Project>) =>
    request<{ project: Project }>('/api/admin/projects', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateProject: (id: number, payload: Partial<Project>) =>
    request<{ project: Project }>(`/api/admin/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  updateProjectStatus: (id: number, publish_status: PublishStatus) =>
    request<{ project: Project }>(`/api/admin/projects/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ publish_status }),
    }),
  deleteProject: (id: number) =>
    request<{ deleted: boolean }>(`/api/admin/projects/${id}`, {
      method: 'DELETE',
    }),
  addProjectImage: (
    projectId: number,
    payload: { image_url: string; caption?: string; display_order?: number }
  ) =>
    request<{ image: ProjectImage }>(`/api/admin/projects/${projectId}/images`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  deleteProjectImage: (projectId: number, imageId: number) =>
    request<{ deleted: boolean }>(
      `/api/admin/projects/${projectId}/images/${imageId}`,
      { method: 'DELETE' }
    ),

  // Achievements
  getAchievements: () =>
    request<{ achievements: Achievement[] }>('/api/admin/achievements'),
  createAchievement: (payload: Partial<Achievement>) =>
    request<{ achievement: Achievement }>('/api/admin/achievements', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateAchievement: (id: number, payload: Partial<Achievement>) =>
    request<{ achievement: Achievement }>(`/api/admin/achievements/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteAchievement: (id: number) =>
    request<{ deleted: boolean }>(`/api/admin/achievements/${id}`, {
      method: 'DELETE',
    }),

  // Certifications
  getCertifications: () =>
    request<{ certifications: Certification[] }>('/api/admin/certifications'),
  createCertification: (payload: Partial<Certification>) =>
    request<{ certification: Certification }>('/api/admin/certifications', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateCertification: (id: number, payload: Partial<Certification>) =>
    request<{ certification: Certification }>(`/api/admin/certifications/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteCertification: (id: number) =>
    request<{ deleted: boolean }>(`/api/admin/certifications/${id}`, {
      method: 'DELETE',
    }),

  // Skills
  getSkills: () => request<{ skills: Skill[] }>('/api/admin/skills'),
  createSkill: (payload: Partial<Skill>) =>
    request<{ skill: Skill }>('/api/admin/skills', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateSkill: (id: number, payload: Partial<Skill>) =>
    request<{ skill: Skill }>(`/api/admin/skills/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  reorderSkills: (items: Array<{ id: number; display_order: number }>) =>
    request<{ updated: boolean }>('/api/admin/skills/reorder', {
      method: 'PUT',
      body: JSON.stringify({ items }),
    }),
  deleteSkill: (id: number) =>
    request<{ deleted: boolean }>(`/api/admin/skills/${id}`, {
      method: 'DELETE',
    }),

  // Events & Hackathons
  getEvents: () => request<{ events: PortfolioEvent[] }>('/api/admin/events'),
  createEvent: (payload: Partial<PortfolioEvent>) =>
    request<{ event: PortfolioEvent }>('/api/admin/events', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateEvent: (id: number, payload: Partial<PortfolioEvent>) =>
    request<{ event: PortfolioEvent }>(`/api/admin/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteEvent: (id: number) =>
    request<{ deleted: boolean }>(`/api/admin/events/${id}`, {
      method: 'DELETE',
    }),

  // Internships
  getInternships: () =>
    request<{ internships: Internship[] }>('/api/admin/internships'),
  createInternship: (payload: Partial<Internship>) =>
    request<{ internship: Internship }>('/api/admin/internships', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateInternship: (id: number, payload: Partial<Internship>) =>
    request<{ internship: Internship }>(`/api/admin/internships/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteInternship: (id: number) =>
    request<{ deleted: boolean }>(`/api/admin/internships/${id}`, {
      method: 'DELETE',
    }),

  // Experiences
  getExperiences: () =>
    request<{ experiences: Experience[] }>('/api/admin/experiences'),
  createExperience: (payload: Partial<Experience>) =>
    request<{ experience: Experience }>('/api/admin/experiences', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateExperience: (id: number, payload: Partial<Experience>) =>
    request<{ experience: Experience }>(`/api/admin/experiences/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteExperience: (id: number) =>
    request<{ deleted: boolean }>(`/api/admin/experiences/${id}`, {
      method: 'DELETE',
    }),

  // Leadership
  getLeadership: () =>
    request<{ leadershipRoles: LeadershipRole[] }>('/api/admin/leadership'),
  createLeadership: (payload: Partial<LeadershipRole>) =>
    request<{ leadershipRole: LeadershipRole }>('/api/admin/leadership', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateLeadership: (id: number, payload: Partial<LeadershipRole>) =>
    request<{ leadershipRole: LeadershipRole }>(`/api/admin/leadership/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteLeadership: (id: number) =>
    request<{ deleted: boolean }>(`/api/admin/leadership/${id}`, {
      method: 'DELETE',
    }),

  // Education
  getEducation: () =>
    request<{ education: Education[] }>('/api/admin/education'),
  createEducation: (payload: Partial<Education>) =>
    request<{ education: Education }>('/api/admin/education', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateEducation: (id: number, payload: Partial<Education>) =>
    request<{ education: Education }>(`/api/admin/education/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteEducation: (id: number) =>
    request<{ deleted: boolean }>(`/api/admin/education/${id}`, {
      method: 'DELETE',
    }),

  // Contact Messages
  getMessages: (params?: { status?: string; search?: string }) => {
    const q = new URLSearchParams();
    if (params?.status) q.set('status', params.status);
    if (params?.search) q.set('search', params.search);
    const qs = q.toString();
    return request<{ messages: ContactMessage[] }>(
      `/api/admin/messages${qs ? `?${qs}` : ''}`
    );
  },
  updateMessageStatus: (id: number, status: 'unread' | 'read' | 'archived') =>
    request<{ message: ContactMessage }>(`/api/admin/messages/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  deleteMessage: (id: number) =>
    request<{ deleted: boolean }>(`/api/admin/messages/${id}`, {
      method: 'DELETE',
    }),

  // Media Library
  getMedia: (category?: string) =>
    request<{ media: MediaAsset[] }>(
      `/api/admin/media${category && category !== 'all' ? `?category=${encodeURIComponent(category)}` : ''}`
    ),
  uploadMedia: (
    file: File,
    category: MediaCategory,
    altText = '',
    onProgress?: (percent: number) => void
  ): Promise<{ asset: MediaAsset }> =>
    new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      const formData = new FormData();
      formData.append('file', file);
      formData.append('category', category);
      formData.append('alt_text', altText);

      xhr.open('POST', apiUrl('/api/admin/media/upload'), true);
      xhr.withCredentials = true;

      xhr.upload.onprogress = (evt) => {
        if (evt.lengthComputable && onProgress) {
          onProgress(Math.round((evt.loaded / evt.total) * 100));
        }
      };

      xhr.onload = () => {
        try {
          const parsed = JSON.parse(xhr.responseText || '{}');
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(parsed as { asset: MediaAsset });
          } else {
            reject(new Error(parsed.error || `Upload failed (${xhr.status})`));
          }
        } catch {
          reject(new Error(`Upload failed (${xhr.status})`));
        }
      };

      xhr.onerror = () => reject(new Error('Network error during file upload.'));
      xhr.send(formData);
    }),
  deleteMedia: (id: number) =>
    request<{ deleted: boolean }>(`/api/admin/media/${id}`, {
      method: 'DELETE',
    }),
};
