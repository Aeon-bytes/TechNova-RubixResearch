export interface Author {
  name: string;
  isBold?: boolean;
  affiliationIndex?: string;
}

export interface Paper {
  id: string;
  title: string;
  authors: Author[];
  affiliations?: string[];
  year: number;
  datePublished: string;
  doi: string;
  abstract: string;
  introduction?: string;
  quote?: string;
  tags: string[];
  citations: number;
  citations_count?: number;
  citationsCount?: number;
  pdfAvailable: boolean;
  accessLevel: 'PDF Available' | 'Restricted Access' | 'Peer Reviewed';
  pdfSize?: string;
  isBookmarked?: boolean;
  department: string;
  fullBody?: string;
  rawStatus?: string;
}

export interface User {
  id?: string;
  userId?: string;
  email: string;
  name: string;
  role: string;
  department: string;
  avatarUrl?: string;
  token?: string;
}

export type ViewMode = 'dashboard' | 'library' | 'paper_detail' | 'analytics' | 'assign_role' | 'login' | 'settings';

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'Senior Researcher' | 'Postdoc Fellow' | 'PhD Candidate' | 'Lab Manager' | 'External Collaborator';
  department: string;
  papersCount: number;
  joinedDate: string;
  status: 'Active' | 'Invited' | 'Inactive';
  avatarUrl?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  time: string;
  read: boolean;
  type: 'citation' | 'review' | 'system' | 'collaborator';
}
