import type { Type } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';

/** Renders a component with the selector `fui-ssr-root` on the server and returns the HTML. */
export function renderOnServer(root: Type<unknown>): Promise<string> {
  return renderApplication(
    (context) => bootstrapApplication(root, { providers: [provideServerRendering()] }, context),
    { document: '<!doctype html><html><body><fui-ssr-root></fui-ssr-root></body></html>' },
  );
}

/** Dispatches a cancelable `keydown` and returns the event. */
export function press(el: Element, key: string, init: KeyboardEventInit = {}): KeyboardEvent {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
  el.dispatchEvent(event);
  return event;
}
