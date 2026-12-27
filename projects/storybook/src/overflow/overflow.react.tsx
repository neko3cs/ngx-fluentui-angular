import {
  Button,
  Menu,
  MenuItem,
  MenuList,
  MenuPopover,
  MenuTrigger,
  Overflow,
  OverflowItem,
  useIsOverflowItemVisible,
  useOverflowMenu,
} from '@fluentui/react-components';
import { OVERFLOW_DEMO_ITEMS } from './overflow-options';

export interface ReactOverflowPlaygroundProps {
  width: number;
  overflowDirection: 'end' | 'start';
  minimumVisible: number;
}

function ReactOverflowMenuItem({ id, label }: { id: string; label: string }) {
  const isVisible = useIsOverflowItemVisible(id);
  if (isVisible) {
    return null;
  }
  return <MenuItem>{label}</MenuItem>;
}

function ReactOverflowMenuTrigger() {
  const { ref, overflowCount, isOverflowing } = useOverflowMenu<HTMLButtonElement>();
  if (!isOverflowing) {
    return null;
  }
  return (
    <Menu>
      <MenuTrigger disableButtonEnhancement>
        <Button ref={ref} appearance="subtle">
          +{overflowCount}
        </Button>
      </MenuTrigger>
      <MenuPopover>
        <MenuList>
          {OVERFLOW_DEMO_ITEMS.map((item) => (
            <ReactOverflowMenuItem key={item.id} id={item.id} label={item.label} />
          ))}
        </MenuList>
      </MenuPopover>
    </Menu>
  );
}

export function ReactOverflowPlayground({
  width,
  overflowDirection,
  minimumVisible,
}: ReactOverflowPlaygroundProps) {
  return (
    <Overflow overflowDirection={overflowDirection} minimumVisible={minimumVisible}>
      <div
        style={{
          display: 'flex',
          gap: '4px',
          width: `${width}px`,
          border: '1px solid var(--colorNeutralStroke2)',
          padding: '4px',
          overflow: 'hidden',
        }}
      >
        {OVERFLOW_DEMO_ITEMS.map((item) => (
          <OverflowItem key={item.id} id={item.id} priority={item.priority}>
            <Button appearance="subtle">{item.label}</Button>
          </OverflowItem>
        ))}
        <ReactOverflowMenuTrigger />
      </div>
    </Overflow>
  );
}

export function ReactOverflowMatrix() {
  return (
    <div className="sb-stack">
      <div className="sb-section">
        <span className="sb-section-label">Wide (480px) vs Narrow (260px)</span>
        <ReactOverflowPlayground width={480} overflowDirection="end" minimumVisible={1} />
        <ReactOverflowPlayground width={260} overflowDirection="end" minimumVisible={1} />
      </div>
    </div>
  );
}
