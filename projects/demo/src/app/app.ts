import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { JsonPipe } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import {
  type PartialTheme,
  type Theme,
  teamsLightTheme,
  webDarkTheme,
  webLightTheme,
} from '@fluentui/tokens';
import { FuiButton, FuiButtonIcon } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiCheckbox } from '@neko3cs/ngx-fluentui-angular/checkbox';
import { FUI_VERSION } from '@neko3cs/ngx-fluentui-angular/core';
import { FuiDropdown, FuiOption } from '@neko3cs/ngx-fluentui-angular/dropdown';
import {
  FuiField,
  FuiFieldControl,
  FuiFieldHint,
  FuiFieldLabel,
  type FuiFieldValidationState,
} from '@neko3cs/ngx-fluentui-angular/field';
import { FormField, form, email, required, minLength } from '@angular/forms/signals';
import {
  FuiInput,
  FuiInputContentAfter,
  FuiInputContentBefore,
} from '@neko3cs/ngx-fluentui-angular/input';
import { FluentProvider, FluentThemeService } from '@neko3cs/ngx-fluentui-angular/theme';

type DemoThemeKey = 'webLight' | 'webDark' | 'teamsLight' | 'custom';

const CUSTOM_BRAND_THEME: Theme = {
  ...webLightTheme,
  colorBrandBackground: '#6b2fa0',
  colorBrandForeground1: '#6b2fa0',
  colorNeutralBackground2: '#f6f0fb',
};

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterOutlet,
    JsonPipe,
    FluentProvider,
    FuiButton,
    FuiButtonIcon,
    FuiField,
    FuiFieldControl,
    FuiFieldLabel,
    FuiFieldHint,
    FormField,
    FuiInput,
    FuiInputContentBefore,
    FuiInputContentAfter,
    FuiCheckbox,
    FuiDropdown,
    FuiOption,
  ],
  selector: 'app-root',
  styles: `
    .demo-shell {
      min-height: 100vh;
      padding: var(--spacingVerticalXXL) var(--spacingHorizontalXXL);
      box-sizing: border-box;
    }

    .demo-header {
      margin-bottom: var(--spacingVerticalXL);
    }

    .demo-title {
      margin: 0 0 var(--spacingVerticalXS);
      font-size: var(--fontSizeHero700);
      line-height: var(--lineHeightHero700);
      font-weight: var(--fontWeightSemibold);
    }

    .demo-meta {
      margin: 0;
      color: var(--colorNeutralForeground3);
    }

    .demo-controls {
      display: flex;
      flex-wrap: wrap;
      gap: var(--spacingHorizontalS);
      margin-bottom: var(--spacingVerticalXL);
    }

    .demo-btn {
      padding: var(--spacingVerticalS) var(--spacingHorizontalM);
      border-radius: var(--borderRadiusMedium);
      border: 1px solid var(--colorNeutralStroke1);
      background: var(--colorNeutralBackground1);
      color: var(--colorNeutralForeground1);
      font: inherit;
      cursor: pointer;
    }

    .demo-btn[aria-pressed='true'] {
      background: var(--colorBrandBackground);
      border-color: var(--colorBrandBackground);
      color: var(--colorNeutralForegroundOnBrand);
    }

    .demo-card {
      padding: var(--spacingVerticalL) var(--spacingHorizontalL);
      border-radius: var(--borderRadiusLarge);
      border: 1px solid var(--colorNeutralStroke2);
      background: var(--colorNeutralBackground2);
      margin-bottom: var(--spacingVerticalL);
    }

    .demo-swatch {
      display: inline-block;
      padding: var(--spacingVerticalXS) var(--spacingHorizontalS);
      border-radius: var(--borderRadiusSmall);
      background: var(--colorBrandBackground);
      color: var(--colorNeutralForegroundOnBrand);
      font-size: var(--fontSizeBase200);
    }

    .demo-nested {
      padding: var(--spacingVerticalL) var(--spacingHorizontalL);
      border-radius: var(--borderRadiusLarge);
      border: 1px solid var(--colorNeutralStroke1);
      margin-bottom: var(--spacingVerticalL);
    }

    .demo-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--spacingHorizontalM);
      margin-bottom: var(--spacingVerticalM);
    }

    .demo-row:last-child {
      margin-bottom: 0;
    }

    .demo-subheading {
      margin: var(--spacingVerticalM) 0 var(--spacingVerticalS);
      font-size: var(--fontSizeBase300);
      font-weight: var(--fontWeightSemibold);
      color: var(--colorNeutralForeground2);
    }

    .demo-field-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: var(--spacingVerticalL) var(--spacingHorizontalXL);
      margin-bottom: var(--spacingVerticalL);
    }

    .demo-native-input {
      box-sizing: border-box;
      width: 100%;
      padding: var(--spacingVerticalSNudge) var(--spacingHorizontalMNudge);
      border: var(--strokeWidthThin) solid var(--colorNeutralStroke1);
      border-radius: var(--borderRadiusMedium);
      background: var(--colorNeutralBackground1);
      color: var(--colorNeutralForeground1);
      font: inherit;
    }

    .demo-native-input[aria-invalid='true'] {
      border-color: var(--colorPaletteRedBorder2);
    }
  `,
  template: `
    <fui-fluent-provider class="demo-shell">
      <header class="demo-header">
        <h1 class="demo-title">{{ title() }}</h1>
        <p class="demo-meta">Version: {{ version }} · Active theme: {{ activeThemeKey() }}</p>
      </header>

      <section class="demo-controls" aria-label="Theme selector">
        <button
          type="button"
          class="demo-btn"
          [attr.aria-pressed]="activeThemeKey() === 'webLight'"
          (click)="selectTheme('webLight')"
        >
          Web Light
        </button>
        <button
          type="button"
          class="demo-btn"
          [attr.aria-pressed]="activeThemeKey() === 'webDark'"
          (click)="selectTheme('webDark')"
        >
          Web Dark
        </button>
        <button
          type="button"
          class="demo-btn"
          [attr.aria-pressed]="activeThemeKey() === 'teamsLight'"
          (click)="selectTheme('teamsLight')"
        >
          Teams Light
        </button>
        <button
          type="button"
          class="demo-btn"
          [attr.aria-pressed]="activeThemeKey() === 'custom'"
          (click)="selectTheme('custom')"
        >
          Custom Brand
        </button>
      </section>

      <section class="demo-card">
        <h2>Root Theme Surface</h2>
        <p>
          Uses <code>provideFluentTheme()</code> + <code>FluentThemeService</code> CSS variables.
        </p>
        <span class="demo-swatch">colorBrandBackground</span>
      </section>

      <fui-fluent-provider class="demo-nested" [theme]="nestedTheme()">
        <h2>Nested FluentProvider ({{ nestedThemeLabel() }})</h2>
        <p>Overrides the parent theme for this DOM subtree only.</p>
        <div class="demo-row">
          <span class="demo-swatch">Nested colorBrandBackground</span>
          <button fuiButton type="button" appearance="primary" (click)="incrementClicks()">
            Nested Primary
          </button>
          <button fuiButton type="button" (click)="incrementClicks()">Nested Secondary</button>
        </div>
      </fui-fluent-provider>

      <section class="demo-card" aria-label="Button showcase">
        <h2>Button (<code>@neko3cs/ngx-fluentui-angular/button</code>)</h2>
        <p class="demo-meta">Action count: {{ buttonClicks() }}</p>

        <h3 class="demo-subheading">Appearance</h3>
        <div class="demo-row">
          <button fuiButton type="button" (click)="incrementClicks()">Secondary</button>
          <button fuiButton type="button" appearance="primary" (click)="incrementClicks()">
            Primary
          </button>
          <button fuiButton type="button" appearance="outline" (click)="incrementClicks()">
            Outline
          </button>
          <button fuiButton type="button" appearance="subtle" (click)="incrementClicks()">
            Subtle
          </button>
          <button fuiButton type="button" appearance="transparent" (click)="incrementClicks()">
            Transparent
          </button>
        </div>

        <h3 class="demo-subheading">Size</h3>
        <div class="demo-row">
          <button fuiButton type="button" size="small" (click)="incrementClicks()">Small</button>
          <button fuiButton type="button" size="medium" (click)="incrementClicks()">Medium</button>
          <button fuiButton type="button" size="large" (click)="incrementClicks()">Large</button>
        </div>

        <h3 class="demo-subheading">Shape</h3>
        <div class="demo-row">
          <button fuiButton type="button" shape="rounded" (click)="incrementClicks()">
            Rounded
          </button>
          <button fuiButton type="button" shape="circular" (click)="incrementClicks()">
            Circular
          </button>
          <button fuiButton type="button" shape="square" (click)="incrementClicks()">Square</button>
        </div>

        <h3 class="demo-subheading">Icon</h3>
        <div class="demo-row">
          <button fuiButton type="button" appearance="primary" (click)="incrementClicks()">
            <svg fuiButtonIcon viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path
                d="M10 3a.75.75 0 0 1 .75.75v5.5h5.5a.75.75 0 0 1 0 1.5h-5.5v5.5a.75.75 0 0 1-1.5 0v-5.5h-5.5a.75.75 0 0 1 0-1.5h5.5v-5.5A.75.75 0 0 1 10 3Z"
              />
            </svg>
            Icon Before
          </button>
          <button fuiButton type="button" iconPosition="after" (click)="incrementClicks()">
            <svg fuiButtonIcon viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path
                d="M10.22 4.22a.75.75 0 0 1 1.06 0l5.25 5.25a.75.75 0 0 1 0 1.06l-5.25 5.25a.75.75 0 1 1-1.06-1.06l3.97-3.97H4a.75.75 0 0 1 0-1.5h10.19l-3.97-3.97a.75.75 0 0 1 0-1.06Z"
              />
            </svg>
            Icon After
          </button>
          <button
            fuiButton
            type="button"
            iconOnly
            aria-label="Add item"
            (click)="incrementClicks()"
          >
            <svg fuiButtonIcon viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path
                d="M10 3a.75.75 0 0 1 .75.75v5.5h5.5a.75.75 0 0 1 0 1.5h-5.5v5.5a.75.75 0 0 1-1.5 0v-5.5h-5.5a.75.75 0 0 1 0-1.5h5.5v-5.5A.75.75 0 0 1 10 3Z"
              />
            </svg>
          </button>
        </div>

        <h3 class="demo-subheading">Disabled &amp; Anchor</h3>
        <div class="demo-row">
          <button fuiButton type="button" disabled (click)="incrementClicks()">Disabled</button>
          <button fuiButton type="button" disabledFocusable (click)="incrementClicks()">
            Disabled Focusable
          </button>
          <button
            fuiButton
            type="button"
            appearance="primary"
            disabledFocusable
            (click)="incrementClicks()"
          >
            Primary Disabled Focusable
          </button>
          <a fuiButton href="#button-link" (click)="onAnchorDemoClick($event)">Anchor Button</a>
          <a fuiButton href="#button-link-disabled" disabled (click)="incrementClicks()">
            Disabled Anchor
          </a>
        </div>
      </section>

      <section class="demo-card" aria-label="Field showcase">
        <h2>Field (<code>@neko3cs/ngx-fluentui-angular/field</code>)</h2>

        <h3 class="demo-subheading">Validation States &amp; Required / Hint</h3>
        <div class="demo-field-grid">
          <fui-field
            label="Email"
            required
            hint="Use your work email address."
            [validationState]="demoFieldState()"
            [validationMessage]="demoFieldMessage()"
          >
            <input
              fuiFieldControl
              class="demo-native-input"
              type="email"
              placeholder="name@example.com"
            />
          </fui-field>

          <fui-field
            label="Password strength"
            validationState="warning"
            validationMessage="Consider adding a symbol for stronger security."
          >
            <input fuiFieldControl class="demo-native-input" type="password" value="password123" />
          </fui-field>

          <fui-field
            label="Display name"
            validationState="success"
            validationMessage="This display name is available."
          >
            <input fuiFieldControl class="demo-native-input" type="text" value="fluent-dev" />
          </fui-field>

          <fui-field label="Notes" validationState="none" hint="Optional additional details.">
            <input fuiFieldControl class="demo-native-input" type="text" />
          </fui-field>
        </div>

        <div class="demo-row">
          <button fuiButton type="button" size="small" (click)="setDemoFieldState('error')">
            Error
          </button>
          <button fuiButton type="button" size="small" (click)="setDemoFieldState('warning')">
            Warning
          </button>
          <button fuiButton type="button" size="small" (click)="setDemoFieldState('success')">
            Success
          </button>
          <button fuiButton type="button" size="small" (click)="setDemoFieldState('none')">
            None
          </button>
        </div>

        <h3 class="demo-subheading">Orientation &amp; Size</h3>
        <div class="demo-field-grid">
          <fui-field label="Small field" size="small" hint="Compact typography">
            <input fuiFieldControl class="demo-native-input" type="text" />
          </fui-field>

          <fui-field label="Large field" size="large" hint="Prominent label typography">
            <input fuiFieldControl class="demo-native-input" type="text" />
          </fui-field>

          <fui-field
            orientation="horizontal"
            required
            validationState="none"
            hint="Aligned side-by-side with the input."
          >
            <span fuiFieldLabel>Horizontal <strong>slot</strong></span>
            <input fuiFieldControl class="demo-native-input" type="text" />
            <span fuiFieldHint>Custom <code>[fuiFieldHint]</code> slot</span>
          </fui-field>
        </div>
      </section>

      <section class="demo-card" aria-label="Input showcase">
        <h2>Input (<code>@neko3cs/ngx-fluentui-angular/input</code>)</h2>

        <h3 class="demo-subheading">Appearance</h3>
        <div class="demo-field-grid">
          <fui-input placeholder="outline (default)" aria-label="Outline" />
          <fui-input appearance="underline" placeholder="underline" aria-label="Underline" />
          <fui-input
            appearance="filled-darker"
            placeholder="filled-darker"
            aria-label="Filled darker"
          />
          <fui-input
            appearance="filled-lighter"
            placeholder="filled-lighter"
            aria-label="Filled lighter"
          />
        </div>

        <h3 class="demo-subheading">Size, contentBefore / contentAfter, disabled</h3>
        <div class="demo-field-grid">
          <fui-input size="small" placeholder="small" aria-label="Small" />
          <fui-input size="medium" placeholder="medium" aria-label="Medium" />
          <fui-input size="large" placeholder="large" aria-label="Large" />
          <fui-input placeholder="Search" aria-label="Search" type="search">
            <span fuiInputContentBefore aria-hidden="true">🔍</span>
            <span fuiInputContentAfter>.com</span>
          </fui-input>
          <fui-input placeholder="Disabled" aria-label="Disabled" disabled />
          <fui-input aria-label="Readonly" readonly value="Read only" />
        </div>

        <h3 class="demo-subheading">Signal Forms + &lt;fui-field&gt; validation</h3>
        <form class="demo-field-grid" (submit)="$event.preventDefault(); submitSignup()">
          <fui-field
            label="Name"
            [required]="signupForm.name().required()"
            [validationState]="showError(signupForm.name()) ? 'error' : 'none'"
            [validationMessage]="
              showError(signupForm.name()) ? signupForm.name().errors()[0]?.message : undefined
            "
          >
            <fui-input [formField]="signupForm.name" placeholder="Your name" />
          </fui-field>

          <fui-field
            label="Email"
            size="large"
            [required]="signupForm.email().required()"
            hint="Used for notifications."
            [validationState]="showError(signupForm.email()) ? 'error' : 'none'"
            [validationMessage]="
              showError(signupForm.email()) ? signupForm.email().errors()[0]?.message : undefined
            "
          >
            <fui-input [formField]="signupForm.email" type="email" appearance="filled-lighter" />
          </fui-field>

          <div class="demo-row">
            <button fuiButton type="submit" appearance="primary">Submit</button>
            <span class="demo-meta"
              >Model: {{ signupModel() | json }} · Submitted: {{ submitted() }}</span
            >
          </div>
        </form>
      </section>

      <section class="demo-card" aria-label="Dropdown showcase">
        <h2>Dropdown (<code>@neko3cs/ngx-fluentui-angular/dropdown</code>)</h2>

        <h3 class="demo-subheading">Appearance</h3>
        <div class="demo-row">
          <fui-dropdown placeholder="outline (default)" aria-label="Outline">
            <fui-option value="cat">Cat</fui-option>
            <fui-option value="dog">Dog</fui-option>
            <fui-option value="fish" disabled>Fish (disabled)</fui-option>
            <fui-option value="bird">Bird</fui-option>
          </fui-dropdown>
          <fui-dropdown appearance="underline" placeholder="underline" aria-label="Underline">
            <fui-option value="cat">Cat</fui-option>
            <fui-option value="dog">Dog</fui-option>
          </fui-dropdown>
          <fui-dropdown
            appearance="filled-darker"
            placeholder="filled-darker"
            aria-label="Filled darker"
          >
            <fui-option value="cat">Cat</fui-option>
            <fui-option value="dog">Dog</fui-option>
          </fui-dropdown>
          <fui-dropdown
            appearance="filled-lighter"
            placeholder="filled-lighter"
            aria-label="Filled lighter"
          >
            <fui-option value="cat">Cat</fui-option>
            <fui-option value="dog">Dog</fui-option>
          </fui-dropdown>
        </div>

        <h3 class="demo-subheading">Size and state</h3>
        <div class="demo-row">
          <fui-dropdown size="small" placeholder="small" aria-label="Small">
            <fui-option value="a">Option A</fui-option>
          </fui-dropdown>
          <fui-dropdown size="medium" placeholder="medium" aria-label="Medium">
            <fui-option value="a">Option A</fui-option>
          </fui-dropdown>
          <fui-dropdown size="large" placeholder="large" aria-label="Large">
            <fui-option value="a">Option A</fui-option>
          </fui-dropdown>
          <fui-dropdown disabled value="a" aria-label="Disabled">
            <fui-option value="a">Disabled</fui-option>
          </fui-dropdown>
          <fui-dropdown readonly value="a" aria-label="Readonly">
            <fui-option value="a">Readonly</fui-option>
          </fui-dropdown>
        </div>

        <h3 class="demo-subheading">Dynamic options (&#64;for)</h3>
        <div class="demo-row">
          <fui-dropdown [(value)]="demoDropdownValue" placeholder="Pick a fruit" aria-label="Fruit">
            @for (item of demoDropdownItems(); track item.id) {
              <fui-option [value]="item.id">{{ item.label }}</fui-option>
            }
          </fui-dropdown>
          <button fuiButton type="button" (click)="toggleDropdownItems()">Swap options</button>
          <span class="demo-meta">value: {{ demoDropdownValue() || '(none)' }}</span>
        </div>

        <h3 class="demo-subheading">Signal Forms + &lt;fui-field&gt; validation</h3>
        <form class="demo-field-grid" (submit)="$event.preventDefault(); submitPet()">
          <fui-field
            label="Favorite pet"
            [required]="petForm.pet().required()"
            [validationState]="showError(petForm.pet()) ? 'error' : 'none'"
            [validationMessage]="
              showError(petForm.pet()) ? petForm.pet().errors()[0]?.message : undefined
            "
          >
            <fui-dropdown [formField]="petForm.pet" placeholder="Select a pet">
              <fui-option value="cat">Cat</fui-option>
              <fui-option value="dog">Dog</fui-option>
              <fui-option value="bird">Bird</fui-option>
            </fui-dropdown>
          </fui-field>
          <div class="demo-row">
            <button fuiButton type="submit" appearance="primary">Submit</button>
            <span class="demo-meta"
              >Model: {{ petModel() | json }} · Submitted: {{ petSubmitted() }}</span
            >
          </div>
        </form>
      </section>

      <section class="demo-card" aria-label="Checkbox showcase">
        <h2>Checkbox (<code>@neko3cs/ngx-fluentui-angular/checkbox</code>)</h2>

        <h3 class="demo-subheading">States</h3>
        <div class="demo-row">
          <fui-checkbox label="Unchecked" />
          <fui-checkbox label="Checked" [(checked)]="demoChecked" />
          <fui-checkbox
            label="Indeterminate"
            [(checked)]="demoMixedChecked"
            [(indeterminate)]="demoMixed"
          />
          <fui-checkbox label="Disabled" disabled />
          <fui-checkbox label="Disabled checked" disabled [checked]="true" />
          <fui-checkbox label="Readonly checked" readonly [checked]="true" />
        </div>
        <span class="demo-meta"
          >checked: {{ demoChecked() }} · mixed demo: checked={{ demoMixedChecked() }},
          indeterminate={{ demoMixed() }}</span
        >

        <h3 class="demo-subheading">Size, shape, labelPosition</h3>
        <div class="demo-row">
          <fui-checkbox label="Medium" [checked]="true" />
          <fui-checkbox label="Large" size="large" [checked]="true" />
          <fui-checkbox label="Circular" shape="circular" [checked]="true" />
          <fui-checkbox label="Circular large" shape="circular" size="large" [checked]="true" />
          <fui-checkbox label="Label before" labelPosition="before" [checked]="true" />
        </div>

        <h3 class="demo-subheading">Signal Forms + &lt;fui-field&gt; validation</h3>
        <form class="demo-field-grid" (submit)="$event.preventDefault(); submitTerms()">
          <fui-field
            label="Terms"
            [required]="termsForm.accepted().required()"
            [validationState]="showError(termsForm.accepted()) ? 'error' : 'none'"
            [validationMessage]="
              showError(termsForm.accepted())
                ? termsForm.accepted().errors()[0]?.message
                : undefined
            "
          >
            <fui-checkbox
              [formField]="termsForm.accepted"
              label="I agree to the terms of service"
            />
          </fui-field>
          <div class="demo-row">
            <button fuiButton type="submit" appearance="primary">Accept</button>
            <span class="demo-meta"
              >Model: {{ termsModel() | json }} · Submitted: {{ termsSubmitted() }}</span
            >
          </div>
        </form>
      </section>

      <router-outlet />
    </fui-fluent-provider>
  `,
})
export class App {
  private readonly themeService = inject(FluentThemeService);

  protected readonly title = signal('@neko3cs/ngx-fluentui-angular');
  protected readonly version = FUI_VERSION;
  protected readonly activeThemeKey = signal<DemoThemeKey>('webLight');
  protected readonly buttonClicks = signal(0);
  protected readonly demoFieldState = signal<FuiFieldValidationState>('error');
  protected readonly demoFieldMessage = computed<string | undefined>(() => {
    switch (this.demoFieldState()) {
      case 'error':
        return 'Please enter a valid email address.';
      case 'warning':
        return 'External domain detected.';
      case 'success':
        return 'Email verified.';
      case 'none':
        return undefined;
    }
  });

  protected readonly nestedTheme = computed<PartialTheme>(() =>
    this.activeThemeKey() === 'webDark' ? webLightTheme : webDarkTheme,
  );
  protected readonly nestedThemeLabel = computed(() =>
    this.activeThemeKey() === 'webDark' ? 'Web Light' : 'Web Dark',
  );

  protected selectTheme(key: DemoThemeKey): void {
    this.activeThemeKey.set(key);

    switch (key) {
      case 'webLight':
        this.themeService.setTheme(webLightTheme);
        break;
      case 'webDark':
        this.themeService.setTheme(webDarkTheme);
        break;
      case 'teamsLight':
        this.themeService.setTheme(teamsLightTheme);
        break;
      case 'custom':
        this.themeService.setTheme(CUSTOM_BRAND_THEME);
        break;
    }
  }

  protected incrementClicks(): void {
    this.buttonClicks.update((count) => count + 1);
  }

  protected onAnchorDemoClick(event: MouseEvent): void {
    event.preventDefault();
    this.incrementClicks();
  }

  protected readonly submitted = signal(0);
  protected readonly signupModel = signal({ name: '', email: '' });
  protected readonly signupForm = form(this.signupModel, (path) => {
    required(path.name, { message: 'Name is required.' });
    minLength(path.name, 2, { message: 'Name must be at least 2 characters.' });
    required(path.email, { message: 'Email is required.' });
    email(path.email, { message: 'Enter a valid email address.' });
  });

  protected readonly demoDropdownValue = signal('banana');
  private readonly demoDropdownSwapped = signal(false);
  protected readonly demoDropdownItems = computed(() =>
    this.demoDropdownSwapped()
      ? [
          { id: 'banana', label: 'Banana (swapped)' },
          { id: 'mango', label: 'Mango' },
        ]
      : [
          { id: 'apple', label: 'Apple' },
          { id: 'banana', label: 'Banana' },
          { id: 'cherry', label: 'Cherry' },
        ],
  );
  protected readonly petSubmitted = signal(0);
  protected readonly petModel = signal({ pet: '' });
  protected readonly petForm = form(this.petModel, (path) => {
    required(path.pet, { message: 'Please select a pet.' });
  });

  protected toggleDropdownItems(): void {
    this.demoDropdownSwapped.update((v) => !v);
  }

  protected submitPet(): void {
    if (this.petForm().valid()) {
      this.petSubmitted.update((n) => n + 1);
    } else {
      this.petForm().markAsTouched();
    }
  }

  protected readonly demoChecked = signal(true);
  protected readonly demoMixedChecked = signal(false);
  protected readonly demoMixed = signal(true);
  protected readonly termsSubmitted = signal(0);
  protected readonly termsModel = signal({ accepted: false });
  protected readonly termsForm = form(this.termsModel, (path) => {
    required(path.accepted, { message: 'You must accept the terms.' });
  });

  protected submitTerms(): void {
    if (this.termsForm().valid()) {
      this.termsSubmitted.update((n) => n + 1);
    } else {
      this.termsForm().markAsTouched();
    }
  }

  protected showError(state: { touched(): boolean; invalid(): boolean }): boolean {
    return state.touched() && state.invalid();
  }

  protected submitSignup(): void {
    if (this.signupForm().valid()) {
      this.submitted.update((n) => n + 1);
    } else {
      this.signupForm().markAsTouched();
    }
  }

  protected setDemoFieldState(state: FuiFieldValidationState): void {
    this.demoFieldState.set(state);
  }
}
