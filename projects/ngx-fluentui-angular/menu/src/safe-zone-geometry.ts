/** Position in the viewport. */
export interface Point {
  readonly x: number;
  readonly y: number;
}

/** Shape between a pointer on the target and a container, for an `<svg>` at `left` / `top`. */
export interface SafeZoneShape {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
  /** Triangle, or a wider shape around a corner, from the pointer to the edges facing it. */
  readonly path: string;
  /** Everything but the target, which has to keep receiving the pointer events. */
  readonly clipPath: string;
}

/** Distance in pixels that the shape starts behind the pointer, for movements that are not straight. */
const POINTER_OFFSET = 20;

/**
 * Area that the pointer crosses on its way from `target` to `container`, with the same shape as in
 * `@fluentui/react-components` v9. `null` when the pointer is over the container.
 */
export function getSafeZone(
  pointer: Point,
  container: DOMRect,
  target: DOMRect,
): SafeZoneShape | null {
  const left = Math.min(target.left, container.left);
  const top = Math.min(target.top, container.top);
  const width = Math.max(target.right, container.right) - left;
  const height = Math.max(target.bottom, container.bottom) - top;

  const center = {
    x: container.left + container.width / 2,
    y: container.top + container.height / 2,
  };
  const distance = Math.hypot(pointer.x - center.x, pointer.y - center.y) || 1;
  const scale = (distance + POINTER_OFFSET) / distance;
  const anchor = {
    x: center.x + (pointer.x - center.x) * scale,
    y: center.y + (pointer.y - center.y) * scale,
  };
  const corners = facingCorners(anchor, container);
  if (corners.length === 0) {
    return null;
  }

  const points = [anchor, ...corners].map(({ x, y }) => `${x - left},${y - top}`);
  const x = target.left - left;
  const y = target.top - top;
  return {
    left,
    top,
    width,
    height,
    path: `M ${points.join(' ')} Z`,
    // The inner rectangle runs in the opposite direction, which makes it a hole.
    clipPath:
      `M 0,0 H ${width} V ${height} H 0 Z ` +
      `M ${x},${y} V ${y + target.height} H ${x + target.width} V ${y} Z`,
  };
}

/** Corners of `rect` that span the shape seen from `from`, in the order of its outline. */
function facingCorners({ x, y }: Point, rect: DOMRect): readonly Point[] {
  const topLeft = { x: rect.left, y: rect.top };
  const topRight = { x: rect.right, y: rect.top };
  const bottomRight = { x: rect.right, y: rect.bottom };
  const bottomLeft = { x: rect.left, y: rect.bottom };
  const isLeft = x < rect.left;
  const isRight = x > rect.right;
  if (y < rect.top) {
    if (isLeft) return [bottomLeft, topLeft, topRight];
    if (isRight) return [topLeft, topRight, bottomRight];
    return [topLeft, topRight];
  }
  if (y > rect.bottom) {
    if (isLeft) return [topLeft, bottomLeft, bottomRight];
    if (isRight) return [topRight, bottomRight, bottomLeft];
    return [bottomRight, bottomLeft];
  }
  if (isLeft) return [bottomLeft, topLeft];
  if (isRight) return [topRight, bottomRight];
  return [];
}
