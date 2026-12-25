import { getSafeZone } from './safe-zone-geometry';

describe('getSafeZone', () => {
  const target = new DOMRect(0, 100, 100, 30);
  const points = (path: string) =>
    path
      .slice(2, -2)
      .split(' ')
      .map((point) => point.split(',').map((value) => Math.round(Number(value))));

  it('spans the edge facing the pointer, starting behind it', () => {
    const zone = getSafeZone({ x: 50, y: 150 }, new DOMRect(100, 100, 100, 100), target)!;
    expect(zone).toMatchObject({ left: 0, top: 100, width: 200, height: 100 });
    // Relative to the top left corner of the area.
    expect(points(zone.path)).toEqual([
      [30, 50],
      [100, 100],
      [100, 0],
    ]);
    expect(zone.clipPath).toBe('M 0,0 H 200 V 100 H 0 Z M 0,0 V 30 H 100 V 0 Z');
  });

  it('mirrors to the other side and goes around corners', () => {
    const left = getSafeZone({ x: 50, y: 150 }, new DOMRect(-100, 100, 100, 100), target)!;
    expect(left.left).toBe(-100);
    expect(points(left.path)).toEqual([
      [170, 50],
      [100, 0],
      [100, 100],
    ]);
    const below = getSafeZone({ x: 50, y: 110 }, new DOMRect(0, 130, 100, 100), target)!;
    expect(points(below.path)).toEqual([
      [50, -10],
      [0, 30],
      [100, 30],
    ]);
    const diagonal = getSafeZone({ x: 50, y: 110 }, new DOMRect(200, 200, 100, 100), target)!;
    expect(points(diagonal.path)).toHaveLength(4);
  });

  it('is empty when the pointer is over the container', () => {
    expect(getSafeZone({ x: 50, y: 110 }, new DOMRect(-200, -100, 500, 500), target)).toBeNull();
  });
});
