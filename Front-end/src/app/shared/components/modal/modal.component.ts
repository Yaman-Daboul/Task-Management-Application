import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { AppIconComponent } from '../app-icon/app-icon.component';

/** Generic dialog: overlay + panel with a title. Content is projected. Closes on Esc or backdrop click. */
@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [AppIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'closed.emit()' },
  template: `
    <div class="modal-backdrop" (click)="closed.emit()">
      <div
        class="modal"
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="title()"
        (click)="$event.stopPropagation()"
      >
        <header class="modal__header">
          <h2 class="modal__title">{{ title() }}</h2>
          <button type="button" class="modal__close" aria-label="إغلاق" (click)="closed.emit()">
            <app-icon name="close" />
          </button>
        </header>
        <div class="modal__body">
          <ng-content />
        </div>
      </div>
    </div>
  `,
  styles: `
    .modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 100;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1rem;
      background: var(--color-backdrop);
    }

    .modal {
      width: 100%;
      max-width: 480px;
      max-height: calc(100vh - 2rem);
      overflow-y: auto;
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius);
      box-shadow: var(--shadow-md);
    }

    .modal__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding: 1rem 1.25rem;
      border-bottom: 1px solid var(--color-border);
    }

    .modal__title {
      margin: 0;
      font-size: 1.15rem;
    }

    .modal__close {
      display: inline-flex;
      padding: 0.35rem;
      color: var(--color-text-muted);
      background: transparent;
      border: 0;
      border-radius: var(--radius-sm);
      cursor: pointer;
    }

    .modal__close:hover {
      color: var(--color-text);
      background: var(--color-surface-alt);
    }

    .modal__body {
      padding: 1.25rem;
    }
  `,
})
export class ModalComponent {
  readonly title = input.required<string>();
  readonly closed = output<void>();
}
