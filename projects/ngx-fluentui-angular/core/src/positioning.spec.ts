import {
  type FuiPositioning,
  getConnectedPositions,
  getPlacedSide,
  placeArrow,
} from './positioning';

describe('getConnectedPositions', () => {
  it('returns the preferred position first and flips to the opposite side', () => {
    expect(getConnectedPositions('above-start', 4, false)).toEqual([
      { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -4 },
      { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 4 },
    ]);
    expect(getConnectedPositions('after-top', 4, false).map((p) => [p.originX, p.originY])).toEqual(
      [
        ['end', 'top'],
        ['start', 'top'],
        ['center', 'top'],
        ['center', 'bottom'],
      ],
    );
  });

  it('mirrors horizontal offsets in RTL', () => {
    const offsets = (isRtl: boolean) =>
      (['before', 'after'] as const).map((p) => getConnectedPositions(p, 4, isRtl)[0].offsetX);
    expect(offsets(false)).toEqual([-4, 4]);
    expect(offsets(true)).toEqual([4, -4]);
  });
});

describe('getConnectedPositions with coverTarget', () => {
  it('aligns the far edges without an offset', () => {
    const edges = (positioning: FuiPositioning) =>
      getConnectedPositions(positioning, 8, false, true).map(
        (p) =>
          `${p.originX} ${p.originY} / ${p.overlayX} ${p.overlayY} ${p.offsetX || p.offsetY || 0}`,
      );
    expect(edges('above-start')).toEqual([
      'start bottom / start bottom 0',
      'start top / start top 0',
    ]);
    expect(edges('below')).toEqual([
      'center top / center top 0',
      'center bottom / center bottom 0',
    ]);
    expect(edges('before').slice(0, 2)).toEqual([
      'end center / end center 0',
      'start center / start center 0',
    ]);
    expect(edges('after-top')[0]).toBe('start top / start top 0');
  });
});

describe('getPlacedSide', () => {
  it.each([false, true])('returns the preferred or flipped side, coverTarget: %s', (cover) => {
    const sides = (positioning: FuiPositioning) => {
      const positions = getConnectedPositions(positioning, 4, false, cover);
      return positions.map((position) => getPlacedSide(positioning, positions, position));
    };
    expect(sides('above-start')).toEqual(['above', 'below']);
    expect(sides('below')).toEqual(['below', 'above']);
    expect(sides('before').slice(0, 2)).toEqual(['before', 'after']);
    expect(sides('after-top').slice(0, 2)).toEqual(['after', 'before']);
  });
});

describe('placeArrow', () => {
  it('points at the center of the target within the surface', () => {
    const surface = document.createElement('div');
    surface.getBoundingClientRect = () => new DOMRect(100, 100, 200, 50);
    const arrow = () => [surface.dataset['fuiSide'], surface.style.cssText];
    const [above, below] = getConnectedPositions('above', 0, false);
    const [before, after] = getConnectedPositions('before', 0, false);

    placeArrow(surface, { left: 150, top: 160, width: 20, height: 20 }, above);
    expect(arrow()).toEqual(['above', '--fui-arrow-position: 60px;']);
    placeArrow(surface, { left: 0, top: 0, width: 20, height: 20 }, below);
    expect(arrow()).toEqual(['below', '--fui-arrow-position: 12px;']);
    placeArrow(surface, { left: 310, top: 115, width: 20, height: 20 }, before);
    expect(arrow()).toEqual(['before', '--fui-arrow-position: 25px;']);
    placeArrow(surface, { left: 0, top: 500, width: 20, height: 20 }, after);
    expect(arrow()).toEqual(['after', '--fui-arrow-position: 38px;']);
  });
});
