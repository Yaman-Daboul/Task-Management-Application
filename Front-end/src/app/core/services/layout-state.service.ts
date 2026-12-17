import { Injectable, signal } from '@angular/core';

const SIDEBAR_COLLAPSED_KEY = 'tm-sidebar-collapsed';
const MOBILE_BREAKPOINT_QUERY = '(max-width: 900px)';

/**
 * Sidebar state shared between the Navbar (toggle button) and the Sidebar.
 * - Desktop: the sidebar collapses to an icon-only rail (choice is remembered).
 * - Mobile : the sidebar is an overlay that opens and closes.
 */
@Injectable({ providedIn: 'root' })
export class LayoutStateService {
  private readonly mobileQuery = window.matchMedia(MOBILE_BREAKPOINT_QUERY);

  readonly isMobile = signal(this.mobileQuery.matches);
  readonly collapsed = signal(this.readStoredCollapsed());
  readonly mobileOpen = signal(false);

  constructor() {
    this.mobileQuery.addEventListener('change', (event) => {
      this.isMobile.set(event.matches);
      if (!event.matches) {
        this.mobileOpen.set(false);
      }
    });
  }

  toggleSidebar(): void {
    if (this.isMobile()) {
      this.mobileOpen.update((isOpen) => !isOpen);
      return;
    }

    this.collapsed.update((isCollapsed) => !isCollapsed);
    this.storeCollapsed(this.collapsed());
  }

  closeMobileSidebar(): void {
    this.mobileOpen.set(false);
  }

  private readStoredCollapsed(): boolean {
    try {
      return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === 'true';
    } catch {
      return false;
    }
  }

  private storeCollapsed(value: boolean): void {
    try {
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(value));
    } catch {
      // نتجاهل الخطأ إذا كان التخزين المحلي غير متاح.
    }
  }
}
