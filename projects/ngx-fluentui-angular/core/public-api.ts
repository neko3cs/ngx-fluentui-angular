/*
 * Public API Surface of @neko3cs/ngx-fluentui-angular/core
 */

export { FuiActionElement } from './src/action-element';
export { FuiIdGenerator } from './src/id-generator';
export * from './src/version';
export { FuiAnnouncer, type FuiPoliteness } from './src/announcer';
export { FUI_INTENT_ICON_PATHS, type FuiIntent } from './src/intent-icons';
export { createKeptMotion } from './src/kept-motion';
export { FuiRestoreTargets } from './src/restore-targets';
export { getTabbableElements } from './src/tabbable';
export { injectPopupLocation } from './src/popup-location';
export {
  type FuiPositioning,
  getConnectedPositions,
  getPlacedSide,
  placeArrow,
} from './src/positioning';
export { isElementRtl, optionalBooleanAttribute, optionalNumberAttribute } from './src/dom-utils';
