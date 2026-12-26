import { InteractivityChecker } from '@angular/cdk/a11y';
import { TestBed } from '@angular/core/testing';
import { getTabbableElements } from './tabbable';

describe('getTabbableElements', () => {
  let container: HTMLElement;
  let interactivity: InteractivityChecker;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    interactivity = TestBed.inject(InteractivityChecker);
    vi.spyOn(interactivity, 'isVisible').mockReturnValue(true);
  });

  afterEach(() => {
    container.remove();
  });

  it('includes summary, audio[controls], and video[controls] unless inert or tabindex=-1', () => {
    container.innerHTML = `
      <details><summary id="sum">Toggle</summary><summary id="sum2">Second</summary></details>
      <audio id="aud" controls></audio>
      <video id="vid" controls></video>
      <video id="vid-neg" controls tabindex="-1"></video>
      <div inert><details><summary id="sum-inert">Inert</summary></details></div>
    `;
    const ids = getTabbableElements(container, interactivity).map((el) => el.id);
    expect(ids).toEqual(['sum', 'aud', 'vid']);
  });

  it('excludes controls inside a disabled fieldset', () => {
    container.innerHTML = `
      <fieldset disabled>
        <button id="in-disabled" type="button">Disabled</button>
        <input id="input-disabled" type="text" />
      </fieldset>
      <button id="enabled" type="button">Enabled</button>
    `;
    const ids = getTabbableElements(container, interactivity).map((el) => el.id);
    expect(ids).toEqual(['enabled']);
  });

  it('keeps only the tab stop of each named radio group', () => {
    container.innerHTML = `
      <input id="u1" type="radio" name="unchecked" />
      <input id="u2" type="radio" name="unchecked" />
      <input id="c1" type="radio" name="checked" />
      <input id="c2" type="radio" name="checked" checked />
      <input id="c3" type="radio" name="checked" />
      <input id="n1" type="radio" />
      <input id="n2" type="radio" />
    `;
    const ids = getTabbableElements(container, interactivity).map((el) => el.id);
    expect(ids).toEqual(['u1', 'c2', 'n1', 'n2']);
  });
});
