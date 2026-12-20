import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FuiButton, FuiButtonIcon } from '@neko3cs/ngx-fluentui-angular/button';

const PLUS_PATH =
  'M10 3a.75.75 0 0 1 .75.75v5.5h5.5a.75.75 0 0 1 0 1.5h-5.5v5.5a.75.75 0 0 1-1.5 0v-5.5h-5.5a.75.75 0 0 1 0-1.5h5.5v-5.5A.75.75 0 0 1 10 3Z';
const ARROW_PATH =
  'M10.22 4.22a.75.75 0 0 1 1.06 0l5.25 5.25a.75.75 0 0 1 0 1.06l-5.25 5.25a.75.75 0 1 1-1.06-1.06l3.97-3.97H4a.75.75 0 0 1 0-1.5h10.19l-3.97-3.97a.75.75 0 0 1 0-1.06Z';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiButton, FuiButtonIcon],
  selector: 'app-button-demo-page',
  template: `
    <h1 class="demo-page-title">Button</h1>
    <p class="demo-lead">
      <code>&#64;neko3cs/ngx-fluentui-angular/button</code> — apply <code>fuiButton</code> to
      <code>button</code> or <code>a</code>.
    </p>

    <section class="demo-card" aria-label="Button showcase">
      <p class="demo-meta">Action count: {{ clicks() }}</p>

      <h3>Appearance</h3>
      <div class="demo-row">
        <button fuiButton type="button" (click)="inc()">Secondary</button>
        <button fuiButton type="button" appearance="primary" (click)="inc()">Primary</button>
        <button fuiButton type="button" appearance="outline" (click)="inc()">Outline</button>
        <button fuiButton type="button" appearance="subtle" (click)="inc()">Subtle</button>
        <button fuiButton type="button" appearance="transparent" (click)="inc()">
          Transparent
        </button>
      </div>

      <h3>Size</h3>
      <div class="demo-row">
        <button fuiButton type="button" size="small" (click)="inc()">Small</button>
        <button fuiButton type="button" size="medium" (click)="inc()">Medium</button>
        <button fuiButton type="button" size="large" (click)="inc()">Large</button>
      </div>

      <h3>Shape</h3>
      <div class="demo-row">
        <button fuiButton type="button" shape="rounded" (click)="inc()">Rounded</button>
        <button fuiButton type="button" shape="circular" (click)="inc()">Circular</button>
        <button fuiButton type="button" shape="square" (click)="inc()">Square</button>
      </div>

      <h3>Icon</h3>
      <div class="demo-row">
        <button fuiButton type="button" appearance="primary" (click)="inc()">
          <svg fuiButtonIcon viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path [attr.d]="plusPath" />
          </svg>
          Icon Before
        </button>
        <button fuiButton type="button" iconPosition="after" (click)="inc()">
          <svg fuiButtonIcon viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path [attr.d]="arrowPath" />
          </svg>
          Icon After
        </button>
        <button fuiButton type="button" iconOnly aria-label="Add item" (click)="inc()">
          <svg fuiButtonIcon viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path [attr.d]="plusPath" />
          </svg>
        </button>
      </div>

      <h3>disabled vs disabledFocusable</h3>
      <p class="demo-meta">
        <code>disabled</code> removes the button from the tab order;
        <code>disabledFocusable</code> keeps it focusable but suppresses clicks. Clicks suppressed
        by neither increase the counter above.
      </p>
      <div class="demo-row">
        <button fuiButton type="button" disabled (click)="inc()">Disabled</button>
        <button fuiButton type="button" disabledFocusable (click)="inc()">
          Disabled Focusable
        </button>
        <button fuiButton type="button" appearance="primary" disabledFocusable (click)="inc()">
          Primary Disabled Focusable
        </button>
      </div>

      <h3>Link buttons</h3>
      <div class="demo-row">
        <a fuiButton href="#button-link" (click)="onAnchor($event)">Anchor Button</a>
        <a fuiButton href="#button-link-disabled" disabled (click)="inc()">Disabled Anchor</a>
      </div>
    </section>
  `,
})
export class ButtonDemoPage {
  protected readonly plusPath = PLUS_PATH;
  protected readonly arrowPath = ARROW_PATH;
  protected readonly clicks = signal(0);

  protected inc(): void {
    this.clicks.update((n) => n + 1);
  }

  protected onAnchor(event: MouseEvent): void {
    event.preventDefault();
    this.inc();
  }
}
