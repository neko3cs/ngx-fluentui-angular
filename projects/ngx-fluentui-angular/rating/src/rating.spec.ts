import { Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, disabled, form, min, readonly } from '@angular/forms/signals';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { FuiRating } from './rating';
import {
  type FuiRatingColor,
  FuiRatingIconFilled,
  FuiRatingIconOutline,
  type FuiRatingSize,
  type FuiRatingStep,
} from './rating-context';
import { FuiRatingDisplay } from './rating-display';

describe('FuiRating & FuiRatingDisplay', () => {
  it('renders rating items, supports [(value)] selection, hover preview, size, color, and itemLabel', async () => {
    @Component({
      imports: [FuiRating],
      template: `<fui-rating
        [(value)]="score"
        [max]="max()"
        [size]="size()"
        [color]="color()"
        [itemLabel]="labelFn"
        aria-label="Product rating"
      />`,
    })
    class HostComponent {
      readonly score = signal(3);
      readonly max = signal(5);
      readonly size = signal<FuiRatingSize>('extra-large');
      readonly color = signal<FuiRatingColor>('marigold');
      readonly labelFn = (v: number) => `${v} stars`;
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const host = fixture.nativeElement.querySelector('fui-rating') as HTMLElement;
    const group = host.querySelector('[role="radiogroup"]') as HTMLElement;
    const radios = Array.from(host.querySelectorAll<HTMLInputElement>('input[type="radio"]'));

    expect(host.hasAttribute('aria-label')).toBe(false);
    expect(group.getAttribute('aria-label')).toBe('Product rating');
    expect(radios.length).toBe(5);
    expect(radios[2].checked).toBe(true);
    expect(radios[2].getAttribute('aria-label')).toBe('3 stars');
    expect(host.querySelectorAll('.fui-rating-item__selected').length).toBe(3);
    expect(host.querySelectorAll('.fui-rating-item__indicator--marigold').length).toBe(5);

    // Click 4th star
    radios[3].checked = true;
    radios[3].dispatchEvent(new Event('change', { bubbles: true }));
    await fixture.whenStable();
    expect(fixture.componentInstance.score()).toBe(4);
    expect(host.querySelectorAll('.fui-rating-item__selected').length).toBe(4);

    // Hover preview on 2nd star, then mouseleave restores actual value
    radios[1].dispatchEvent(new MouseEvent('mouseenter'));
    await fixture.whenStable();
    expect(host.querySelectorAll('.fui-rating-item__selected').length).toBe(2);

    group.dispatchEvent(new MouseEvent('mouseleave'));
    await fixture.whenStable();
    expect(host.querySelectorAll('.fui-rating-item__selected').length).toBe(4);

    // Size & color updates
    fixture.componentInstance.size.set('small');
    fixture.componentInstance.color.set('brand');
    await fixture.whenStable();
    expect(host.querySelector('.fui-rating-item--small')).not.toBeNull();
    expect(host.querySelector('.fui-rating-item__indicator--brand')).not.toBeNull();
  });

  it('navigates in step increments (1 and 0.5) via arrow keys, Home, and End', async () => {
    @Component({
      imports: [FuiRating],
      template: `<fui-rating [(value)]="score" [step]="step()" [max]="5" aria-label="Score" />`,
    })
    class HostComponent {
      readonly score = signal(2);
      readonly step = signal<FuiRatingStep>(0.5);
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const group = fixture.nativeElement.querySelector('[role="radiogroup"]') as HTMLElement;
    const radios = () =>
      Array.from(
        (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLInputElement>(
          'input[type="radio"]',
        ),
      );

    // 5 items * 2 inputs (half + full) = 10 radio inputs
    expect(radios().length).toBe(10);

    const press = (key: string) => {
      const ev = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
      group.dispatchEvent(ev);
      return ev;
    };

    const rightEv = press('ArrowRight');
    await fixture.whenStable();
    expect(rightEv.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.score()).toBe(2.5);
    expect(document.activeElement).toBe(radios().find((r) => r.value === '2.5'));
    expect(fixture.nativeElement.querySelector('.fui-rating-item__selected--half')).not.toBeNull();

    press('ArrowLeft');
    await fixture.whenStable();
    expect(fixture.componentInstance.score()).toBe(2);

    press('End');
    await fixture.whenStable();
    expect(fixture.componentInstance.score()).toBe(5);

    press('Home');
    await fixture.whenStable();
    expect(fixture.componentInstance.score()).toBe(0.5);

    // Switch to step=1
    fixture.componentInstance.step.set(1);
    fixture.componentInstance.score.set(2);
    await fixture.whenStable();
    expect(radios().length).toBe(5);

    press('ArrowUp');
    await fixture.whenStable();
    expect(fixture.componentInstance.score()).toBe(3);

    press('ArrowDown');
    await fixture.whenStable();
    expect(fixture.componentInstance.score()).toBe(2);
  });

  it('supports custom filled and outline icon templates', async () => {
    @Component({
      imports: [FuiRating, FuiRatingIconFilled, FuiRatingIconOutline],
      template: `
        <fui-rating [value]="2" [max]="4" aria-label="Custom icons">
          <ng-template fuiRatingIconFilled><span class="custom-filled">★</span></ng-template>
          <ng-template fuiRatingIconOutline><span class="custom-outline">☆</span></ng-template>
        </fui-rating>
      `,
    })
    class HostComponent {}

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelectorAll('.custom-filled').length).toBe(2);
    expect(fixture.nativeElement.querySelectorAll('.custom-outline').length).toBe(2);
  });

  it('syncs with Signal Forms ([formField]) and integrates with <fui-field>', async () => {
    @Component({
      imports: [FuiField, FuiRating, FormField],
      template: `
        <fui-field
          label="Satisfaction"
          hint="Select 1 to 5 stars"
          required
          [validationState]="f.score().touched() && f.score().invalid() ? 'error' : 'none'"
          [validationMessage]="
            f.score().touched() && f.score().invalid() ? f.score().errors()[0]?.message : undefined
          "
        >
          <fui-rating #rating [formField]="f.score" [step]="0.5" />
        </fui-field>
        <fui-rating id="locked" [formField]="f.locked" aria-label="Locked" />
        <fui-rating id="frozen" [formField]="f.frozen" aria-label="Frozen" />
      `,
    })
    class HostComponent {
      readonly rating = viewChild.required<FuiRating>('rating');
      readonly isLocked = signal(true);
      readonly model = signal({ score: 0, locked: 3, frozen: 4 });
      readonly f = form(this.model, (p) => {
        min(p.score, 1, { message: 'Please select at least 1 star.' });
        disabled(p.locked, () => this.isLocked());
        readonly(p.frozen);
      });
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const groups = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('[role="radiogroup"]'),
    );
    const [scoreGroup, lockedGroup, frozenGroup] = groups;

    expect(scoreGroup.getAttribute('aria-labelledby')).toBeTruthy();
    expect(scoreGroup.getAttribute('aria-describedby')).toBeTruthy();
    expect(scoreGroup.getAttribute('aria-required')).toBe('true');
    expect(lockedGroup.getAttribute('aria-disabled')).toBe('true');
    expect(frozenGroup.getAttribute('aria-readonly')).toBe('true');

    // Focus and blur triggers touched + validation error
    fixture.componentInstance.rating().focus();
    scoreGroup.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }));
    await fixture.whenStable();
    expect(fixture.componentInstance.f.score().touched()).toBe(true);
    expect(scoreGroup.getAttribute('aria-invalid')).toBe('true');

    // Arrow key updates Signal Form model in 0.5 increments
    scoreGroup.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(fixture.componentInstance.model().score).toBe(0.5);

    scoreGroup.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(fixture.componentInstance.model().score).toBe(1);
    expect(scoreGroup.getAttribute('aria-invalid')).toBeNull();

    // Readonly blocks keyboard updates
    frozenGroup.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(fixture.componentInstance.model().frozen).toBe(4);
  });

  it('renders FuiRatingDisplay with value, count, compact mode, and ARIA labelling', async () => {
    @Component({
      imports: [FuiRatingDisplay],
      template: `<fui-rating-display
        [value]="value()"
        [count]="count()"
        [compact]="compact()"
        [max]="5"
        size="large"
        color="marigold"
      />`,
    })
    class HostComponent {
      readonly value = signal(3.5);
      readonly count = signal(1240);
      readonly compact = signal(false);
    }

    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const host = fixture.nativeElement.querySelector('fui-rating-display') as HTMLElement;
    const valueEl = host.querySelector('.fui-rating-display__value') as HTMLElement;
    const countEl = host.querySelector('.fui-rating-display__count') as HTMLElement;

    expect(host.getAttribute('role')).toBe('img');
    expect(host.getAttribute('aria-labelledby')).toBe(`${valueEl.id} ${countEl.id}`);
    expect(host.querySelectorAll('fui-rating-item').length).toBe(5);
    expect(host.querySelectorAll('input[type="radio"]').length).toBe(0);
    expect(host.querySelector('.fui-rating-item__selected--half')).not.toBeNull();
    expect(valueEl.textContent?.trim()).toBe('3.5');
    expect(countEl.textContent?.trim()).toBe((1240).toLocaleString());

    fixture.componentInstance.compact.set(true);
    await fixture.whenStable();
    expect(host.querySelectorAll('fui-rating-item').length).toBe(1);
  });

  it('renders safely on the server (SSR)', async () => {
    @Component({
      selector: 'app-ssr-rating',
      imports: [FuiRating, FuiRatingDisplay],
      template: `
        <fui-rating [value]="3.5" [step]="0.5" aria-label="SSR rating" />
        <fui-rating-display [value]="4.5" [count]="42" />
      `,
    })
    class SsrHost {}

    const html = await renderApplication(
      (context) =>
        bootstrapApplication(SsrHost, { providers: [provideServerRendering()] }, context),
      { document: '<app-ssr-rating></app-ssr-rating>' },
    );

    expect(html).toContain('fui-rating');
    expect(html).toContain('role="radiogroup"');
    expect(html).toContain('fui-rating-display');
    expect(html).toContain('4.5');
  });
});
