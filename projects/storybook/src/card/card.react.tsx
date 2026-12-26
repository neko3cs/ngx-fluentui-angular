import {
  Button,
  Card,
  CardFooter,
  CardHeader,
  CardPreview,
  type CardProps,
  Checkbox,
} from '@fluentui/react-components';
import { useState } from 'react';

export interface ReactCardPlaygroundProps extends Required<
  Pick<CardProps, 'appearance' | 'size' | 'orientation' | 'focusMode' | 'disabled'>
> {
  selectable: boolean;
  floatingAction: boolean;
  preview: boolean;
}

export function ReactCardPlayground({
  selectable,
  floatingAction,
  preview,
  ...props
}: ReactCardPlaygroundProps) {
  const [selected, setSelected] = useState(false);
  return (
    <>
      <Button>Before</Button>
      <Card
        {...props}
        {...(selectable && {
          selected,
          onSelectionChange: (_, data) => setSelected(data.selected),
        })}
        className="sb-card"
        floatingAction={
          floatingAction ? (
            <Checkbox
              aria-label="Select"
              checked={selected}
              onChange={(_, data) => setSelected(data.checked === true)}
            />
          ) : undefined
        }
      >
        {preview && (
          <CardPreview>
            <div className="sb-card__preview" />
          </CardPreview>
        )}
        <CardHeader header="Card title" />
        <CardFooter>
          <Button>First</Button>
          <Button>Last</Button>
        </CardFooter>
      </Card>
      <Button>After</Button>
    </>
  );
}
