import {
  Button,
  Drawer,
  DrawerBody,
  DrawerFooter,
  DrawerHeader,
  DrawerHeaderTitle,
  type DrawerProps,
  Input,
} from '@fluentui/react-components';
import { useState } from 'react';

export interface ReactDrawerPlaygroundProps extends Required<
  Pick<DrawerProps, 'type' | 'position' | 'size' | 'unmountOnClose'>
> {
  separator: boolean;
  mountNode: boolean;
}

export function ReactDrawerPlayground({
  type,
  position,
  size,
  separator,
  unmountOnClose,
  mountNode,
}: ReactDrawerPlaygroundProps) {
  const [open, setOpen] = useState(false);
  const [panel, setPanel] = useState<HTMLElement | null>(null);
  const typeProps =
    type === 'inline'
      ? { type, separator }
      : {
          type,
          mountNode: mountNode ? panel : undefined,
          onOpenChange: (_: unknown, data: { open: boolean }) => setOpen(data.open),
        };
  return (
    <>
      <Button onClick={() => setOpen(!open)}>Toggle</Button>
      <div
        ref={setPanel}
        className={position === 'bottom' ? 'sb-drawer sb-drawer--bottom' : 'sb-drawer'}
      >
        <Drawer
          {...typeProps}
          position={position}
          size={size}
          unmountOnClose={unmountOnClose}
          open={open}
        >
          <DrawerHeader>
            <DrawerHeaderTitle>Drawer title</DrawerHeaderTitle>
          </DrawerHeader>
          <DrawerBody>
            <Input aria-label="Name" />
            {Array.from({ length: 12 }, (_, index) => (
              <p key={index}>Paragraph {index + 1}</p>
            ))}
          </DrawerBody>
          <DrawerFooter>
            <Button onClick={() => setOpen(false)}>Close</Button>
          </DrawerFooter>
        </Drawer>
        <p>Page content</p>
      </div>
    </>
  );
}
