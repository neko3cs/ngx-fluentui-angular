import { InteractivityChecker } from '@angular/cdk/a11y';
import { Directionality } from '@angular/cdk/bidi';
import { Component, inject, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import {
  FuiDialog,
  type FuiDialogOpenChange,
  FuiDialogSurface,
  FuiDialogTrigger,
} from '@neko3cs/ngx-fluentui-angular/dialog';
import { FluentProvider, webDarkTheme } from '@neko3cs/ngx-fluentui-angular/theme';
import { press, renderOnServer } from '../../testing/test-utils';
import {
  FuiDrawer,
  FuiDrawerContent,
  type FuiDrawerMountNode,
  type FuiDrawerPosition,
  type FuiDrawerSize,
  type FuiDrawerType,
  FuiInlineDrawer,
  FuiOverlayDrawer,
} from './drawer';
import {
  FuiDrawerBody,
  FuiDrawerFooter,
  FuiDrawerHeader,
  FuiDrawerHeaderAction,
  FuiDrawerHeaderNavigation,
  FuiDrawerHeaderTitle,
} from './drawer-parts';

const drawer = () => document.querySelector<HTMLElement>('.fui-drawer');
const PARTS = [
  FuiDrawerBody,
  FuiDrawerContent,
  FuiDrawerFooter,
  FuiDrawerHeader,
  FuiDrawerHeaderAction,
  FuiDrawerHeaderNavigation,
  FuiDrawerHeaderTitle,
];
const CONTENT = `
  <ng-template fuiDrawerContent>
    <fui-drawer-header>
      <fui-drawer-header-navigation>Back</fui-drawer-header-navigation>
      <fui-drawer-header-title>Title<i fuiDrawerHeaderAction></i></fui-drawer-header-title>
    </fui-drawer-header>
    <fui-drawer-body>Body</fui-drawer-body>
    <fui-drawer-footer>
      <button id="close" type="button" (click)="open.set(false)">Close</button>
    </fui-drawer-footer>
  </ng-template>
`;

describe('Drawer', () => {
  @Component({
    selector: 'fui-ssr-root',
    imports: [FluentProvider, FuiDialogTrigger, FuiOverlayDrawer, ...PARTS],
    template: `
      <fui-fluent-provider [theme]="theme" dir="rtl">
        <fui-overlay-drawer [position]="position()" [size]="size()" [(open)]="open">
          <button id="trigger" type="button" fuiDialogTrigger>Open</button>
          ${CONTENT}
        </fui-overlay-drawer>
      </fui-fluent-provider>
    `,
  })
  class OverlayHost {
    readonly theme = webDarkTheme;
    readonly open = signal(false);
    readonly position = signal<FuiDrawerPosition>('end');
    readonly size = signal<FuiDrawerSize>('medium');
  }

  @Component({
    imports: [FuiInlineDrawer, ...PARTS],
    template: `
      <fui-inline-drawer position="bottom" size="full" separator [(open)]="open">
        ${CONTENT}
      </fui-inline-drawer>
    `,
  })
  class InlineHost {
    readonly open = signal(true);
  }

  @Component({
    imports: [FuiDrawer, ...PARTS],
    template: `<fui-drawer separator [type]="type()" [(open)]="open">${CONTENT}</fui-drawer>`,
  })
  class SwitchHost {
    readonly open = signal(true);
    readonly type = signal<FuiDrawerType>('overlay');
  }

  async function render<T>(component: new () => T) {
    vi.spyOn(TestBed.inject(InteractivityChecker), 'isVisible').mockReturnValue(true);
    const fixture = TestBed.createComponent(component);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    return { fixture, host: fixture.componentInstance };
  }

  afterEach(() => {
    TestBed.resetTestingModule();
    document.querySelectorAll('.cdk-overlay-container').forEach((el) => el.remove());
  });

  it('overlay タイプで指定した端に名前付きモーダルとして開き、閉じた際にフォーカスを復元すること', async () => {
    const { fixture, host } = await render(OverlayHost);
    const trigger = document.getElementById('trigger')!;
    trigger.focus();
    trigger.click();
    await fixture.whenStable();

    for (const name of ['overlay', 'end', 'medium']) {
      expect(drawer()!.classList).toContain(`fui-drawer--${name}`);
    }
    expect(drawer()!.getAttribute('role')).toBe('dialog');
    expect(drawer()!.getAttribute('aria-modal')).toBe('true');
    expect(document.getElementById(drawer()!.getAttribute('aria-labelledby')!)!.textContent).toBe(
      'Title',
    );
    expect(drawer()!.querySelector('.fui-drawer-header-title__action i')).not.toBeNull();
    expect(drawer()!.closest('.cdk-overlay-pane')!.getAttribute('dir')).toBe('rtl');
    expect(
      drawer()!.closest('.cdk-overlay-pane')!.getAttribute('data-fui-theme-scope'),
    ).toBeTruthy();
    expect(document.activeElement).toBe(document.getElementById('close'));

    press(document.activeElement!, 'Escape');
    await fixture.whenStable();
    expect(host.open()).toBe(false);
    expect(drawer()).toBeNull();
    expect(document.activeElement).toBe(trigger);

    trigger.click();
    await fixture.whenStable();
    document.querySelector<HTMLElement>('.fui-modal-backdrop')!.click();
    expect(host.open()).toBe(false);
  });

  it('Drawer 内でさらに Dialog や Drawer を開いたとき、ページ背景を再度暗くすること', async () => {
    @Component({
      imports: [FuiOverlayDrawer, FuiDrawerContent, FuiDialog, FuiDialogSurface],
      template: `
        <fui-overlay-drawer size="large" [open]="true">
          <ng-template fuiDrawerContent aria-label="Outer">
            <fui-overlay-drawer [open]="true">
              <ng-template fuiDrawerContent aria-label="Drawer">Text</ng-template>
            </fui-overlay-drawer>
            <fui-dialog [open]="true">
              <ng-template fuiDialogSurface aria-label="Dialog">Text</ng-template>
            </fui-dialog>
          </ng-template>
        </fui-overlay-drawer>
      `,
    })
    class NestedHost {}
    await render(NestedHost);
    const backdrops = [...document.querySelectorAll<HTMLElement>('.fui-modal-backdrop')];
    expect(backdrops.length).toBe(3);
    expect(backdrops.some((el) => el.classList.contains('fui-modal-backdrop--nested'))).toBe(false);
    expect(backdrops[0].style.getPropertyValue('--fui-modal-backdrop-duration')).toBe(
      'var(--durationSlower)',
    );
  });

  it('inline タイプでは dialog セマンティクスを持たずインラインに描画すること', async () => {
    const { fixture, host } = await render(InlineHost);
    expect((fixture.nativeElement as HTMLElement).contains(drawer())).toBe(true);
    for (const name of ['inline', 'bottom', 'full', 'separator']) {
      expect(drawer()!.classList).toContain(`fui-drawer--${name}`);
    }
    expect(drawer()!.hasAttribute('role')).toBe(false);
    expect(drawer()!.querySelector('h2')!.hasAttribute('id')).toBe(false);
    expect(document.activeElement).toBe(document.body);

    host.open.set(false);
    await fixture.whenStable();
    expect(drawer()).toBeNull();
  });

  it('同じコンテンツのまま overlay と inline を切り替えられること', async () => {
    const { fixture, host } = await render(SwitchHost);
    const overlay = drawer()!;
    expect(overlay.classList).toContain('fui-drawer--overlay');
    expect(overlay.querySelector('h2')!.id).toBe(overlay.getAttribute('aria-labelledby'));

    host.type.set('inline');
    await fixture.whenStable();
    expect(document.querySelector('.fui-drawer--overlay')).toBeNull();
    expect(drawer()!.className).toContain('fui-drawer--inline');
    expect(drawer()!.textContent).toContain('Body');

    document.getElementById('close')!.click();
    await fixture.whenStable();
    expect([host.open(), drawer()]).toEqual([false, null]);
  });

  describe('kept content, cancellation and mountNode', () => {
    @Component({
      selector: 'fui-ssr-root',
      imports: [FuiDrawer, FuiDrawerContent],
      template: `
        <div id="panel" #panel></div>
        <fui-drawer
          [type]="type()"
          [mountNode]="isMounted() ? panel : null"
          [unmountOnClose]="unmount()"
          [(open)]="open"
          (beforeOpenChange)="onBeforeOpenChange($event)"
        >
          <ng-template fuiDrawerContent aria-label="Drawer"><input id="input" /></ng-template>
        </fui-drawer>
      `,
    })
    class FullHost {
      readonly open = signal(false);
      readonly type = signal<FuiDrawerType>('overlay');
      readonly isMounted = signal(false);
      readonly unmount = signal(false);
      readonly changes: string[] = [];
      onBeforeOpenChange(change: FuiDialogOpenChange) {
        this.changes.push(change.type);
        change.preventDefault();
      }
    }

    it.each(['overlay', 'inline'] as const)(
      '%s タイプで unmountOnClose: false のときコンテンツを保持すること',
      async (type) => {
        const { fixture, host } = await render(FullHost);
        host.type.set(type);
        await fixture.whenStable();
        const element = drawer()!;
        const input = document.getElementById('input') as HTMLInputElement;
        const state = () => [
          element.hasAttribute('inert'),
          element.classList.contains('fui-drawer--closed'),
          /--(enter|leave)/.exec(element.className)?.[1],
        ];
        expect(state()).toEqual([true, true, undefined]);
        host.open.set(true);
        await fixture.whenStable();
        expect(state()).toEqual([false, false, 'enter']);
        input.value = 'draft';
        host.open.set(false);
        await fixture.whenStable();
        expect(state()).toEqual([true, true, 'leave']);
        expect(drawer()).toBe(element);
        expect((document.getElementById('input') as HTMLInputElement).value).toBe('draft');
      },
    );

    it('閉じるリクエストを通知し、beforeOpenChange でキャンセルできること', async () => {
      const { fixture, host } = await render(FullHost);
      host.open.set(true);
      await fixture.whenStable();
      press(document.getElementById('input')!, 'Escape');
      document.querySelector<HTMLElement>('.fui-modal-backdrop')!.click();
      expect(host.changes).toEqual(['escapeKeyDown', 'backdropClick']);
      expect(host.open()).toBe(true);
    });

    it('指定した mountNode 内に描画し、mountNode の変更にも追従すること', async () => {
      const { fixture, host } = await render(FullHost);
      const panel = document.getElementById('panel')!;
      const isInPanel = () => [
        panel.contains(drawer()),
        panel.contains(document.querySelector('.fui-modal-backdrop')),
      ];
      expect(isInPanel()).toEqual([false, false]);
      host.isMounted.set(true);
      await fixture.whenStable();
      expect(isInPanel()).toEqual([true, true]);
      expect(panel.firstElementChild!.classList).toContain('fui-modal-mount');

      host.open.set(true);
      await fixture.whenStable();
      expect(isInPanel()).toEqual([true, true]);
      expect(document.activeElement).toBe(document.getElementById('input'));

      host.isMounted.set(false);
      await fixture.whenStable();
      expect(isInPanel()).toEqual([false, false]);
      expect(document.querySelectorAll('.fui-drawer').length).toBe(1);
      expect(document.activeElement).toBe(document.getElementById('input'));
    });

    it('mountNode に { element, className } オブジェクトを指定してマウント先とクラスを制御できること', async () => {
      @Component({
        imports: [FuiDrawer, FuiDrawerContent],
        template: `
          <div #panel id="obj-panel"></div>
          <fui-drawer [mountNode]="mountNode()" [open]="true">
            <ng-template fuiDrawerContent aria-label="ObjDrawer">Body</ng-template>
          </fui-drawer>
        `,
      })
      class MountObjectHost {
        readonly mountNode = signal<FuiDrawerMountNode>({ className: 'custom-mount extra' });
      }

      const { fixture, host } = await render(MountObjectHost);
      try {
        const panel = document.getElementById('obj-panel')!;
        let overlayHost = drawer()!.closest('.cdk-overlay-pane')!.parentElement!;
        expect(panel.contains(drawer())).toBe(false);
        expect(overlayHost.classList).toContain('custom-mount');
        expect(overlayHost.classList).toContain('extra');

        host.mountNode.set({ element: panel, className: 'in-panel' });
        await fixture.whenStable();
        overlayHost = drawer()!.closest('.cdk-overlay-pane')!.parentElement!;
        expect(panel.contains(drawer())).toBe(true);
        expect(overlayHost.classList).toContain('fui-modal-mount');
        expect(overlayHost.classList).toContain('in-panel');
        expect(overlayHost.classList).not.toContain('custom-mount');

        host.mountNode.set({ element: panel, className: 'updated-class' });
        await fixture.whenStable();
        expect(overlayHost.classList).toContain('updated-class');
        expect(overlayHost.classList).not.toContain('in-panel');
      } finally {
        fixture.nativeElement.remove();
      }
    });

    it('閉じたときに mountNode からアンマウントすること', async () => {
      const { fixture, host } = await render(FullHost);
      host.unmount.set(true);
      host.isMounted.set(true);
      host.open.set(true);
      await fixture.whenStable();
      expect(document.getElementById('panel')!.contains(drawer())).toBe(true);
      host.open.set(false);
      await fixture.whenStable();
      expect(drawer()).toBeNull();
    });

    it('fuiDialogTrigger を持つ Drawer を inline に切り替えてもエラーを投げず、overlay では閉じられること', async () => {
      @Component({
        imports: [FuiDrawer, FuiDrawerContent, FuiDialogTrigger],
        template: `
          <fui-drawer [type]="type()" [(open)]="open">
            <ng-template fuiDrawerContent>
              <button id="inline-trigger" type="button" fuiDialogTrigger>Close</button>
            </ng-template>
          </fui-drawer>
        `,
      })
      class InlineTriggerHost {
        readonly type = signal<FuiDrawerType>('overlay');
        readonly open = signal(true);
      }

      const { fixture, host } = await render(InlineTriggerHost);
      try {
        host.type.set('inline');
        await fixture.whenStable();
        const btn = document.getElementById('inline-trigger')!;
        expect(() => btn.click()).not.toThrow();
        expect(host.open()).toBe(true);

        host.type.set('overlay');
        await fixture.whenStable();
        document.getElementById('inline-trigger')!.click();
        await fixture.whenStable();
        expect(host.open()).toBe(false);
      } finally {
        fixture.nativeElement.remove();
      }
    });

    it('親フォームの @Host() 境界を壊さず、途中の FluentProvider の dir スコープを継承すること', async () => {
      @Component({
        selector: 'fui-dir-probe',
        template: `<span id="dir-value">{{ dir.value }}</span>`,
      })
      class DirProbe {
        readonly dir = inject(Directionality);
      }

      @Component({
        selector: 'fui-inner-overlay-drawer',
        imports: [DirProbe, FormsModule, FluentProvider, FuiOverlayDrawer, FuiDrawerContent],
        template: `
          <fui-overlay-drawer [open]="true">
            <fui-fluent-provider dir="rtl">
              <ng-template fuiDrawerContent aria-label="Form">
                <input id="drawer-input" [(ngModel)]="query" />
                <fui-dir-probe />
              </ng-template>
            </fui-fluent-provider>
          </fui-overlay-drawer>
        `,
      })
      class InnerOverlayDrawer {
        query = 'hello';
      }

      @Component({
        imports: [FormsModule, InnerOverlayDrawer],
        template: `<form><fui-inner-overlay-drawer /></form>`,
      })
      class OuterFormHost {}

      const { fixture } = await render(OuterFormHost);
      try {
        const input = document.getElementById('drawer-input') as HTMLInputElement;
        expect(input.value).toBe('hello');
        expect(document.getElementById('dir-value')!.textContent).toBe('rtl');
      } finally {
        fixture.nativeElement.remove();
      }
    });

    it('開いた状態で mountNode が変わってもフォーカス復元先を保持すること', async () => {
      @Component({
        imports: [FuiOverlayDrawer, ...PARTS],
        template: `
          <button id="open-drawer" type="button" (click)="open.set(true)">Open</button>
          <div #panel id="mount-panel"></div>
          <fui-overlay-drawer [mountNode]="mounted() ? panel : null" [(open)]="open">
            ${CONTENT}
          </fui-overlay-drawer>
        `,
      })
      class MountChangeHost {
        readonly open = signal(false);
        readonly mounted = signal(true);
      }

      const { fixture, host } = await render(MountChangeHost);
      try {
        const btn = document.getElementById('open-drawer')!;
        btn.focus();
        btn.click();
        await fixture.whenStable();
        expect(document.getElementById('mount-panel')!.contains(drawer())).toBe(true);

        host.mounted.set(false);
        await fixture.whenStable();
        expect(document.getElementById('mount-panel')!.contains(drawer())).toBe(false);

        press(document.activeElement as HTMLElement, 'Escape');
        await fixture.whenStable();
        expect(host.open()).toBe(false);
        expect(document.activeElement).toBe(btn);
      } finally {
        fixture.nativeElement.remove();
      }
    });

    it('SSR 環境で保持された inline コンテンツを描画し、overlay は描画しないこと', async () => {
      @Component({
        selector: 'fui-ssr-root',
        imports: [FuiInlineDrawer, FuiDrawerContent],
        template: `
          <fui-inline-drawer [unmountOnClose]="false">
            <ng-template fuiDrawerContent>Kept</ng-template>
          </fui-inline-drawer>
        `,
      })
      class SsrKept {}
      expect(await renderOnServer(SsrKept)).toMatch(/inert[^>]*>Kept/);
      expect(await renderOnServer(FullHost)).not.toContain('id="input"');
    });
  });

  it('コンテンツがスクロールされて見切れている間、ヘッダーとフッターに区切りスタイルを適用すること', async () => {
    const { fixture } = await render(InlineHost);
    const body = document.querySelector('.fui-drawer-body')!;
    const separators = async (scrollTop: number, scrollHeight = 300) => {
      Object.defineProperties(body, {
        scrollTop: { value: scrollTop, configurable: true },
        scrollHeight: { value: scrollHeight, configurable: true },
        clientHeight: { value: 100, configurable: true },
      });
      body.dispatchEvent(new Event('scroll'));
      await fixture.whenStable();
      return [
        document.querySelector('.fui-drawer-header--separator') !== null,
        document.querySelector('.fui-drawer-footer--separator') !== null,
      ];
    };
    expect(await separators(0)).toEqual([false, true]);
    expect(await separators(50)).toEqual([true, true]);
    expect(await separators(199)).toEqual([true, false]);
    expect(await separators(0, 100)).toEqual([false, false]);
  });

  it('SSR 環境で正常にレンダリングすること', async () => {
    @Component({
      selector: 'fui-ssr-root',
      imports: [FuiInlineDrawer, FuiDrawerBody, FuiDrawerContent],
      template: `
        <fui-inline-drawer [open]="true">
          <ng-template fuiDrawerContent><fui-drawer-body>Inline</fui-drawer-body></ng-template>
        </fui-inline-drawer>
      `,
    })
    class SsrInline {}
    expect(await renderOnServer(SsrInline)).toContain('Inline');
    expect(await renderOnServer(OverlayHost)).toContain('id="trigger"');
  });
});
