import { AppIconName } from '../shared/components/app-icon/app-icon.component';

export interface NavItem {
  label: string;
  icon: AppIconName;
  /** Route for a plain link. Leave empty for a group that only has children. */
  route?: string;
  /** Optional sub-links; the sidebar renders them as an expandable group. */
  children?: NavChildItem[];
}

export interface NavChildItem {
  label: string;
  route: string;
}

/** Add a new entry here and it appears in the sidebar automatically. */
export const NAV_ITEMS: NavItem[] = [
  { label: 'المهام', icon: 'tasks', route: '/tasks' },
  { label: 'التصنيفات', icon: 'tag', route: '/categories' },
  { label: 'المفضلة', icon: 'star', route: '/favorites' },
  { label: 'الملف الشخصي', icon: 'user', route: '/profile' },
];
