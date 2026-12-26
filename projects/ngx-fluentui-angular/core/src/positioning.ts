import type { ConnectedPosition } from '@angular/cdk/overlay';

/** Side and alignment of an overlay relative to its target, matching `@fluentui/react-components` v9. */
export type FuiPositioning =
  | 'above'
  | 'above-start'
  | 'above-end'
  | 'below'
  | 'below-start'
  | 'below-end'
  | 'before'
  | 'before-top'
  | 'before-bottom'
  | 'after'
  | 'after-top'
  | 'after-bottom';

type Side = 'above' | 'below' | 'before' | 'after';

const FALLBACKS: Record<Side, readonly Side[]> = {
  above: ['below'],
  below: ['above'],
  before: ['after', 'above', 'below'],
  after: ['before', 'above', 'below'],
};

/** Smallest distance in pixels between the arrow and the corners of the surface. */
const ARROW_PADDING = 12;

function toPosition(
  side: Side,
  align: string,
  offset: number,
  isRtl: boolean,
  coverTarget: boolean,
): ConnectedPosition {
  if (coverTarget) {
    // The far edges of the overlay and target meet, instead of the near ones.
    const position = toPosition(side, align, 0, isRtl, false);
    return side === 'above' || side === 'below'
      ? { ...position, originY: position.overlayY }
      : { ...position, originX: position.overlayX };
  }
  if (side === 'above' || side === 'below') {
    const x = align === 'start' || align === 'end' ? align : 'center';
    return side === 'above'
      ? { originX: x, originY: 'top', overlayX: x, overlayY: 'bottom', offsetY: -offset }
      : { originX: x, originY: 'bottom', overlayX: x, overlayY: 'top', offsetY: offset };
  }
  const y = align === 'top' || align === 'bottom' ? align : 'center';
  // The CDK mirrors `start` / `end` in RTL, but not the offset.
  const offsetX = (side === 'before') === isRtl ? offset : -offset;
  return side === 'before'
    ? { originX: 'start', originY: y, overlayX: 'end', overlayY: y, offsetX }
    : { originX: 'end', originY: y, overlayX: 'start', overlayY: y, offsetX };
}

/**
 * Preferred position for `positioning`, followed by the ones to flip to. With `coverTarget`, the
 * overlay extends over the target from there, without an `offset`.
 * @internal
 */
export function getConnectedPositions(
  positioning: FuiPositioning,
  offset: number,
  isRtl: boolean,
  coverTarget = false,
): ConnectedPosition[] {
  const [side, align = ''] = positioning.split('-') as [Side, string?];
  return [side, ...FALLBACKS[side]].map((s) => toPosition(s, align, offset, isRtl, coverTarget));
}

/**
 * Side of the target that an overlay with `getConnectedPositions(positioning, ...)` was placed on.
 * With `coverTarget`, it cannot be told from the `position` alone.
 * @internal
 */
export function getPlacedSide(
  positioning: FuiPositioning,
  positions: readonly ConnectedPosition[],
  position: Pick<ConnectedPosition, 'originX' | 'originY' | 'overlayX' | 'overlayY'>,
): Side {
  const side = positioning.split('-')[0] as Side;
  const index = positions.findIndex(
    (other) =>
      other.originX === position.originX &&
      other.originY === position.originY &&
      other.overlayX === position.overlayX &&
      other.overlayY === position.overlayY,
  );
  return [side, ...FALLBACKS[side]][index] ?? side;
}

/** Points the `.fui-arrow` in `surface` at the center of `target`. @internal */
export function placeArrow(
  surface: HTMLElement,
  target: { left: number; top: number; width: number; height: number },
  position: Pick<ConnectedPosition, 'originX' | 'originY' | 'overlayX' | 'overlayY'>,
): void {
  const isVertical = position.originY !== position.overlayY;
  const side: Side = isVertical
    ? position.originY === 'top'
      ? 'above'
      : 'below'
    : position.originX === 'start'
      ? 'before'
      : 'after';
  const rect = surface.getBoundingClientRect();
  const center = isVertical
    ? target.left + target.width / 2 - rect.left
    : target.top + target.height / 2 - rect.top;
  const max = (isVertical ? rect.width : rect.height) - ARROW_PADDING;
  surface.dataset['fuiSide'] = side;
  surface.style.setProperty(
    '--fui-arrow-position',
    `${Math.max(ARROW_PADDING, Math.min(max, center))}px`,
  );
}
