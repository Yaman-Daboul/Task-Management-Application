import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { ModalComponent } from '../modal/modal.component';

/** Yes/no confirmation built on top of app-modal (used for delete actions). */
@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [ModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal [title]="title()" (closed)="cancelled.emit()">
      <p class="confirm__message">{{ message() }}</p>
      <div class="confirm__actions">
        <button type="button" class="btn" [disabled]="busy()" (click)="cancelled.emit()">إلغاء</button>
        <button type="button" class="btn confirm__danger" [disabled]="busy()" (click)="confirmed.emit()">
          {{ busy() ? 'جارٍ التنفيذ...' : confirmLabel() }}
        </button>
      </div>
    </app-modal>
  `,
  styles: `
    .confirm__message {
      margin: 0 0 1.25rem;
      color: var(--color-text-muted);
    }

    .confirm__actions {
      display: flex;
      justify-content: flex-end;
      gap: 0.5rem;
    }

    .confirm__danger {
      color: #ffffff;
      background: var(--color-danger);
      border-color: var(--color-danger);
    }

    .confirm__danger:hover {
      border-color: var(--color-danger);
      opacity: 0.9;
    }
  `,
})
export class ConfirmDialogComponent {
  readonly title = input.required<string>();
  readonly message = input.required<string>();
  readonly confirmLabel = input('تأكيد');
  readonly busy = input(false);

  readonly confirmed = output<void>();
  readonly cancelled = output<void>();
}
