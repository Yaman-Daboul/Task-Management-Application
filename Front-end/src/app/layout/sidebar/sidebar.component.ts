import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { LayoutStateService } from '../../core/services/layout-state.service';
import { AppIconComponent } from '../../shared/components/app-icon/app-icon.component';
import { NAV_ITEMS } from '../nav-items.config';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, AppIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent {
  protected readonly layout = inject(LayoutStateService);
  protected readonly navItems = NAV_ITEMS;

  private readonly openGroups = signal<ReadonlySet<string>>(new Set());

  protected isGroupOpen(label: string): boolean {
    return this.openGroups().has(label);
  }

  protected toggleGroup(label: string): void {
    this.openGroups.update((current) => {
      const next = new Set(current);
      if (next.has(label)) {
        next.delete(label);
      } else {
        next.add(label);
      }
      return next;
    });
  }

  /** On mobile the sidebar is an overlay, so close it after navigating. */
  protected onNavigate(): void {
    this.layout.closeMobileSidebar();
  }
}
