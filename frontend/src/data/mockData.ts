import { Paper, TeamMember, User, NotificationItem } from '../types';

export const INITIAL_USER: User | null = null;

export const INITIAL_PAPERS: Paper[] = [];

export const INITIAL_TEAM_MEMBERS: TeamMember[] = [];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Welcome to Rubix Research Management System',
    time: 'Just now',
    read: false,
    type: 'system',
  },
];
