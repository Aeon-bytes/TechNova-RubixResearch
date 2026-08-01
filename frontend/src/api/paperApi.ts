import { Paper, TeamMember } from '../types';

export interface PaperResponseDTO {
  paperId: string;
  title: string;
  author: string;
  abstracts: string;
  keywords: string[];
  description: string;
  status: string;
  citationsCount: number;
  assignedReviewerIds?: string[];
  reviews?: any[];
  uploadDate?: string;
}

const BACKEND_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080';

function getAuthHeaders(token?: string): Record<string, string> {
  const authToken = token || (typeof window !== 'undefined' ? localStorage.getItem('rubix_auth_token') : null);
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (authToken) {
    headers['Authorization'] = authToken.startsWith('Bearer ') ? authToken : `Bearer ${authToken}`;
  }
  return headers;
}

export function mapPaperDtoToFrontendPaper(dto: PaperResponseDTO, savedPaperIds: string[] = []): Paper {
  const authorNames = dto.author
    ? dto.author.split(',').map((name, idx) => ({
        name: name.trim(),
        isBold: idx === 0,
      }))
    : [{ name: 'Unknown Author', isBold: true }];

  const isSaved = savedPaperIds.includes(dto.paperId);

  return {
    id: dto.paperId,
    title: dto.title || 'Untitled Research Paper',
    authors: authorNames,
    abstract: dto.abstracts || 'No abstract provided.',
    tags: dto.keywords && dto.keywords.length > 0 ? dto.keywords : ['Research', 'Academic'],
    department: dto.description || 'Department of Research',
    year: dto.uploadDate ? new Date(dto.uploadDate).getFullYear() : new Date().getFullYear(),
    datePublished: dto.uploadDate ? new Date(dto.uploadDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'Recently Published',
    doi: `10.1038/rubix.${dto.paperId.slice(0, 8)}`,
    citations: dto.citationsCount || 0,
    pdfAvailable: false,
    accessLevel: dto.status?.toUpperCase() === 'APPROVED' ? 'Peer Reviewed' : 'Restricted Access',
    isBookmarked: isSaved,
  };
}

export async function fetchPapersApi(token?: string): Promise<PaperResponseDTO[]> {
  const headers = getAuthHeaders(token);
  let res: Response | null = null;

  try {
    res = await fetch(`${BACKEND_BASE}/api/v1/papers`, { method: 'GET', headers });
  } catch {
    // Fallback to relative endpoint
  }

  if (!res) {
    try {
      res = await fetch('/api/v1/papers', { method: 'GET', headers });
    } catch (err) {
      console.error('Fetch papers error:', err);
      return [];
    }
  }

  if (!res.ok) {
    return [];
  }

  const data = await res.json().catch(() => []);
  return (Array.isArray(data) ? data : []) as PaperResponseDTO[];
}

export async function fetchUserLibraryApi(token?: string): Promise<PaperResponseDTO[]> {
  const headers = getAuthHeaders(token);
  let res: Response | null = null;

  try {
    res = await fetch(`${BACKEND_BASE}/api/v1/papers/library/me`, { method: 'GET', headers });
  } catch {
    // Fallback
  }

  if (!res) {
    try {
      res = await fetch('/api/v1/papers/library/me', { method: 'GET', headers });
    } catch {
      return [];
    }
  }

  if (!res.ok) {
    return [];
  }

  const data = await res.json().catch(() => []);
  return (Array.isArray(data) ? data : []) as PaperResponseDTO[];
}

export async function savePaperToLibraryApi(paperId: string, token?: string): Promise<string[]> {
  const headers = getAuthHeaders(token);
  let res: Response | null = null;

  try {
    res = await fetch(`${BACKEND_BASE}/api/v1/papers/${paperId}/library`, { method: 'POST', headers });
  } catch {
    // Fallback
  }

  if (!res) {
    try {
      res = await fetch(`/api/v1/papers/${paperId}/library`, { method: 'POST', headers });
    } catch {
      return [];
    }
  }

  if (!res.ok) {
    return [];
  }

  const data = await res.json().catch(() => []);
  return (Array.isArray(data) ? data : []) as string[];
}

export async function removePaperFromLibraryApi(paperId: string, token?: string): Promise<string[]> {
  const headers = getAuthHeaders(token);
  let res: Response | null = null;

  try {
    res = await fetch(`${BACKEND_BASE}/api/v1/papers/${paperId}/library`, { method: 'DELETE', headers });
  } catch {
    // Fallback
  }

  if (!res) {
    try {
      res = await fetch(`/api/v1/papers/${paperId}/library`, { method: 'DELETE', headers });
    } catch {
      return [];
    }
  }

  if (!res.ok) {
    return [];
  }

  const data = await res.json().catch(() => []);
  return (Array.isArray(data) ? data : []) as string[];
}

export async function fetchTeamMembersApi(token?: string): Promise<TeamMember[]> {
  const headers = getAuthHeaders(token);
  let res: Response | null = null;

  try {
    res = await fetch(`${BACKEND_BASE}/api/v1/users`, { method: 'GET', headers });
  } catch {
    // Fallback
  }

  if (!res) {
    try {
      res = await fetch('/api/v1/users', { method: 'GET', headers });
    } catch {
      return [];
    }
  }

  if (!res.ok) {
    return [];
  }

  const data = await res.json().catch(() => []);
  if (!Array.isArray(data)) return [];

  return data.map((u: any, idx: number) => ({
    id: u.userId || `usr-${idx}`,
    name: u.name || 'User',
    email: u.mail || 'user@rubix.edu',
    role: u.role ? u.role.toUpperCase() : 'STUDENT',
    department: u.department || 'Department of Research',
    papersCount: u.savedPaperIds ? u.savedPaperIds.length : 0,
    joinedDate: u.createdAt ? new Date(u.createdAt).toISOString().split('T')[0] : '2024-01-01',
    status: (u.status?.toLowerCase() === 'active' ? 'Active' : 'Inactive') as any,
  }));
}

export async function updateUserProfileApi(
  userId: string,
  payload: { name: string; mail: string; role: string; department: string; status?: string },
  token?: string
): Promise<any> {
  const headers = getAuthHeaders(token);
  let res: Response | null = null;

  try {
    res = await fetch(`${BACKEND_BASE}/api/v1/users/${userId}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(payload),
    });
  } catch {
    // Fallback
  }

  if (!res) {
    try {
      res = await fetch(`/api/v1/users/${userId}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(payload),
      });
    } catch (err) {
      console.error('Update profile error:', err);
      throw err;
    }
  }

  if (!res.ok) {
    const errorText = await res.text().catch(() => 'Failed to update user profile');
    throw new Error(errorText || 'Failed to update user profile');
  }

  return await res.json();
}
