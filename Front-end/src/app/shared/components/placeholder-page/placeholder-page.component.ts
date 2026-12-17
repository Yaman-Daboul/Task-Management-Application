import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';

/** Temporary page shown for features that are built in later phases. */
@Component({
  selector: 'app-placeholder-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="card placeholder">
      <h1>{{ routeData()['title'] }}</h1>
      <p>هذه الصفحة سيتم بناؤها في المرحلة {{ routeData()['phase'] }}.</p>
    </section>
  `,
  styles: `
    .placeholder p {
      margin: 0;
      color: var(--color-text-muted);
    }
  `,
})
export class PlaceholderPageComponent {
  private readonly route = inject(ActivatedRoute);
  protected readonly routeData = toSignal(this.route.data, { initialValue: this.route.snapshot.data });
}
