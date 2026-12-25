import { Directionality, type Direction } from '@angular/cdk/bidi';
import { Overlay, type OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { DOCUMENT } from '@angular/common';
import {
  Component,
  EnvironmentInjector,
  Injector,
  PLATFORM_ID,
  TemplateRef,
  createEnvironmentInjector,
  inject,
  signal,
  viewChild,
  ViewContainerRef,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { type PartialTheme, webDarkTheme, webLightTheme } from '@fluentui/tokens';
import { CdkConnectedOverlay, CdkOverlayOrigin } from '@angular/cdk/overlay';
import { FluentProvider } from './fluent-provider';
import {
  FLUENT_OVERLAY_PARENT,
  FluentOverlayTheme,
  bindFluentOverlayTheme,
} from './fluent-overlay-theme';
import { FLUENT_THEME_SCOPE } from './fluent-theme-scope';
import { provideFluentTheme } from './provide-fluent-theme';
import { getThemeScopeId } from './theme-css-vars';

const INNER: PartialTheme = { colorBrandBackground: '#ff0000' };

@Component({ selector: 'fui-overlay-opener', template: `<ng-template #tpl>Panel</ng-template>` })
class OverlayOpener {
  readonly injector = inject(Injector);
  readonly directionality = inject(Directionality);
  readonly scope = inject(FLUENT_THEME_SCOPE);
  private readonly overlay = inject(Overlay);
  private readonly vcr = inject(ViewContainerRef);
  private readonly tpl = viewChild.required<TemplateRef<unknown>>('tpl');
  ref: OverlayRef | undefined;
  unbind: (() => void) | undefined;

  open(): OverlayRef {
    this.ref = this.overlay.create();
    this.ref.attach(new TemplatePortal(this.tpl(), this.vcr));
    this.unbind = bindFluentOverlayTheme(this.ref, this.injector);
    return this.ref;
  }
}

@Component({
  imports: [FluentProvider, OverlayOpener],
  template: `
    <fui-fluent-provider [theme]="outerTheme()" [dir]="outerDir()">
      <fui-fluent-provider [theme]="innerTheme()" [dir]="innerDir()">
        <fui-overlay-opener />
      </fui-fluent-provider>
    </fui-fluent-provider>
  `,
})
class NestedHost {
  readonly outerTheme = signal<PartialTheme | undefined>(webDarkTheme);
  readonly innerTheme = signal<PartialTheme | undefined>(INNER);
  readonly outerDir = signal<Direction | undefined>(undefined);
  readonly innerDir = signal<Direction | undefined>(undefined);
  readonly opener = viewChild.required(OverlayOpener);
}

function setup() {
  TestBed.configureTestingModule({ providers: [provideFluentTheme(webLightTheme)] });
  const fixture = TestBed.createComponent(NestedHost);
  return { fixture, doc: TestBed.inject(DOCUMENT) };
}

function styleFor(doc: Document, scope: string | null): string {
  return doc.head.querySelector(`style[data-fui-theme-scope="${scope}"]`)?.textContent ?? '';
}

describe('FluentProvider Directionality', () => {
  it('uses dir input, inherits the parent value, and propagates parent changes', async () => {
    const { fixture } = setup();
    await fixture.whenStable();
    const opener = fixture.componentInstance.opener();
    const emitted: Direction[] = [];
    opener.directionality.change.subscribe((d) => emitted.push(d));

    expect(opener.directionality.value).toBe('ltr');

    fixture.componentInstance.outerDir.set('rtl');
    await fixture.whenStable();
    expect(opener.directionality.value).toBe('rtl');
    expect(opener.directionality.valueSignal()).toBe('rtl');
    expect(emitted).toEqual(['rtl']);

    fixture.componentInstance.innerDir.set('ltr');
    await fixture.whenStable();
    expect(opener.directionality.value).toBe('ltr');

    fixture.componentInstance.innerDir.set('rtl');
    await fixture.whenStable();
    expect(emitted).toEqual(['rtl', 'ltr', 'rtl']);

    // Same effective value: no extra emission.
    fixture.componentInstance.outerDir.set('ltr');
    await fixture.whenStable();
    expect(emitted).toEqual(['rtl', 'ltr', 'rtl']);
  });

  it('completes change on destroy', async () => {
    const { fixture } = setup();
    await fixture.whenStable();
    let completed = false;
    fixture.componentInstance.opener().directionality.change.subscribe({
      complete: () => (completed = true),
    });
    fixture.destroy();
    expect(completed).toBe(true);
  });
});

describe('bindFluentOverlayTheme', () => {
  it('tells an enclosing overlay when the overlay is attached and detached', async () => {
    const remove = vi.fn();
    const addChildOverlay = vi.fn(() => remove);
    TestBed.configureTestingModule({
      providers: [{ provide: FLUENT_OVERLAY_PARENT, useValue: { addChildOverlay } }],
    });
    const { fixture } = setup();
    await fixture.whenStable();
    const opener = fixture.componentInstance.opener();
    const ref = opener.open();
    expect([addChildOverlay.mock.calls.length, remove.mock.calls.length]).toEqual([1, 0]);
    ref.detach();
    opener.unbind!();
    expect(remove).toHaveBeenCalledTimes(1);
    ref.dispose();
  });

  it('applies the accumulated theme scope and dir to an Overlay.create overlay', async () => {
    const { fixture, doc } = setup();
    fixture.componentInstance.outerDir.set('rtl');
    await fixture.whenStable();

    const ref = fixture.componentInstance.opener().open();
    const pane = ref.overlayElement;
    const expected = getThemeScopeId({ ...webDarkTheme, ...INNER });

    expect(pane.getAttribute('data-fui-theme-scope')).toBe(expected);
    expect(pane.getAttribute('dir')).toBe('rtl');
    expect(pane.classList.contains('fui-fluent-provider')).toBe(false);
    const css = styleFor(doc, expected);
    expect(css).toContain(`--colorNeutralBackground1:${webDarkTheme.colorNeutralBackground1};`);
    expect(css).toContain('--colorBrandBackground:#ff0000;');

    ref.dispose();
  });

  it('inherits the parent scope when the nested provider only sets dir', async () => {
    const { fixture } = setup();
    fixture.componentInstance.innerTheme.set(undefined);
    fixture.componentInstance.innerDir.set('rtl');
    await fixture.whenStable();

    const opener = fixture.componentInstance.opener();
    const ref = opener.open();
    const expected = getThemeScopeId(webDarkTheme);
    expect(opener.scope()).toBe(expected);
    expect(ref.overlayElement.getAttribute('data-fui-theme-scope')).toBe(expected);
    expect(ref.overlayElement.getAttribute('dir')).toBe('rtl');
    ref.dispose();
  });

  it('follows theme and dir changes while open, then stops after detach', async () => {
    const { fixture, doc } = setup();
    await fixture.whenStable();
    const ref = fixture.componentInstance.opener().open();
    const pane = ref.overlayElement;
    const before = pane.getAttribute('data-fui-theme-scope');

    fixture.componentInstance.innerTheme.set({ colorBrandBackground: '#00ff00' });
    fixture.componentInstance.innerDir.set('rtl');
    await fixture.whenStable();

    const after = pane.getAttribute('data-fui-theme-scope');
    expect(after).not.toBe(before);
    expect(after).toBe(getThemeScopeId({ ...webDarkTheme, colorBrandBackground: '#00ff00' }));
    expect(styleFor(doc, after)).toContain('--colorBrandBackground:#00ff00;');
    expect(pane.getAttribute('dir')).toBe('rtl');

    ref.detach();
    fixture.componentInstance.innerDir.set('ltr');
    await fixture.whenStable();
    expect(pane.getAttribute('dir')).toBe('rtl');
    ref.dispose();
  });

  it('removes the scope attribute when no provider declares a theme anymore', async () => {
    const { fixture } = setup();
    await fixture.whenStable();
    const ref = fixture.componentInstance.opener().open();
    expect(ref.overlayElement.hasAttribute('data-fui-theme-scope')).toBe(true);

    fixture.componentInstance.outerTheme.set(undefined);
    fixture.componentInstance.innerTheme.set(undefined);
    await fixture.whenStable();
    expect(ref.overlayElement.hasAttribute('data-fui-theme-scope')).toBe(false);
    ref.dispose();
  });

  it('cleanup function is idempotent and stops synchronization', async () => {
    const { fixture } = setup();
    await fixture.whenStable();
    const opener = fixture.componentInstance.opener();
    const ref = opener.open();
    opener.unbind?.();
    opener.unbind?.();
    fixture.componentInstance.innerDir.set('rtl');
    await fixture.whenStable();
    expect(ref.overlayElement.getAttribute('dir')).toBe('ltr');
    ref.dispose();
  });

  it('preserves parent overrides when a nested provider passes undefined token entries', async () => {
    const { fixture, doc } = setup();
    fixture.componentInstance.innerTheme.set({
      colorNeutralBackground1: undefined,
      colorBrandBackground: '#ff0000',
    });
    await fixture.whenStable();

    const ref = fixture.componentInstance.opener().open();
    const expected = getThemeScopeId({ ...webDarkTheme, ...INNER });
    expect(ref.overlayElement.getAttribute('data-fui-theme-scope')).toBe(expected);
    expect(styleFor(doc, expected)).toContain(
      `--colorNeutralBackground1:${webDarkTheme.colorNeutralBackground1};`,
    );
    expect(styleFor(doc, expected)).toContain('--colorBrandBackground:#ff0000;');
    ref.dispose();
  });

  it('releases effects when the owning injector is destroyed', async () => {
    TestBed.configureTestingModule({ providers: [provideFluentTheme(webLightTheme)] });
    const scope = signal<string | null>('fui-theme-initial');
    const parentEnv = TestBed.inject(EnvironmentInjector);
    const childEnv = createEnvironmentInjector(
      [{ provide: FLUENT_THEME_SCOPE, useValue: scope.asReadonly() }],
      parentEnv,
    );
    const overlay = TestBed.inject(Overlay);
    const ref = overlay.create();

    bindFluentOverlayTheme(ref, childEnv);
    expect(ref.overlayElement.getAttribute('data-fui-theme-scope')).toBe('fui-theme-initial');

    childEnv.destroy();
    scope.set('fui-theme-updated');
    TestBed.tick();
    expect(ref.overlayElement.getAttribute('data-fui-theme-scope')).toBe('fui-theme-initial');

    ref.dispose();
  });

  it('is a no-op on the server', async () => {
    TestBed.configureTestingModule({
      providers: [provideFluentTheme(webLightTheme), { provide: PLATFORM_ID, useValue: 'server' }],
    });
    const overlay = TestBed.inject(Overlay);
    const ref = overlay.create();
    const cleanup = bindFluentOverlayTheme(ref, TestBed.inject(Injector));
    expect(ref.overlayElement.hasAttribute('dir')).toBe(false);
    expect(ref.overlayElement.hasAttribute('data-fui-theme-scope')).toBe(false);
    expect(() => cleanup()).not.toThrow();
    ref.dispose();
  });
});

describe('fuiOverlayTheme', () => {
  @Component({
    imports: [FluentProvider, CdkOverlayOrigin, CdkConnectedOverlay, FluentOverlayTheme],
    template: `
      <fui-fluent-provider [theme]="outerTheme()" [dir]="dir()">
        <fui-fluent-provider [theme]="innerTheme()">
          <button #origin="cdkOverlayOrigin" cdkOverlayOrigin>Open</button>
          <ng-template
            cdkConnectedOverlay
            fuiOverlayTheme
            [cdkConnectedOverlayOrigin]="origin"
            [cdkConnectedOverlayOpen]="open()"
          >
            <div class="panel">Panel</div>
          </ng-template>
        </fui-fluent-provider>
      </fui-fluent-provider>
    `,
  })
  class ConnectedHost {
    readonly outerTheme = signal<PartialTheme | undefined>(webDarkTheme);
    readonly innerTheme = signal<PartialTheme | undefined>(INNER);
    readonly dir = signal<Direction | undefined>('rtl');
    readonly open = signal(false);
    readonly overlay = viewChild.required(CdkConnectedOverlay);
  }

  it('syncs scope and dir with attach / detach of cdkConnectedOverlay', async () => {
    TestBed.configureTestingModule({ providers: [provideFluentTheme(webLightTheme)] });
    const doc = TestBed.inject(DOCUMENT);
    const fixture = TestBed.createComponent(ConnectedHost);
    await fixture.whenStable();

    fixture.componentInstance.open.set(true);
    await fixture.whenStable();

    const ref = fixture.componentInstance.overlay().overlayRef;
    const expected = getThemeScopeId({ ...webDarkTheme, ...INNER });
    expect(ref.overlayElement.getAttribute('data-fui-theme-scope')).toBe(expected);
    expect(ref.overlayElement.getAttribute('dir')).toBe('rtl');
    expect(ref.hostElement.getAttribute('dir')).toBe('rtl');
    expect(styleFor(doc, expected)).toContain('--colorBrandBackground:#ff0000;');

    fixture.componentInstance.dir.set('ltr');
    fixture.componentInstance.innerTheme.set({ colorBrandBackground: '#0000ff' });
    await fixture.whenStable();
    expect(ref.overlayElement.getAttribute('dir')).toBe('ltr');
    expect(ref.hostElement.getAttribute('dir')).toBe('ltr');
    expect(ref.overlayElement.getAttribute('data-fui-theme-scope')).toBe(
      getThemeScopeId({ ...webDarkTheme, colorBrandBackground: '#0000ff' }),
    );

    fixture.componentInstance.open.set(false);
    await fixture.whenStable();
    fixture.componentInstance.dir.set('rtl');
    await fixture.whenStable();
    expect(ref.overlayElement.getAttribute('dir')).toBe('ltr');

    // Re-opening rebinds with the latest values.
    fixture.componentInstance.open.set(true);
    await fixture.whenStable();
    expect(ref.overlayElement.getAttribute('dir')).toBe('rtl');

    fixture.destroy();
  });
});
