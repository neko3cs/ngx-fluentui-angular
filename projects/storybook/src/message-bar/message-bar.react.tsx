import {
  Button,
  MessageBar,
  MessageBarActions,
  MessageBarBody,
  MessageBarTitle,
  type MessageBarProps,
} from '@fluentui/react-components';
import { MESSAGE_BAR_INTENTS, MESSAGE_BAR_SHAPES } from './message-bar-options';

export type ReactMessageBarPlaygroundProps = Pick<
  MessageBarProps,
  'intent' | 'layout' | 'shape'
> & {
  title: string;
  body: string;
  showActions: boolean;
};

export function ReactMessageBarPlayground({
  title,
  body,
  showActions,
  ...props
}: ReactMessageBarPlaygroundProps) {
  return (
    <MessageBar {...props}>
      <MessageBarBody>
        {title ? <MessageBarTitle>{title}</MessageBarTitle> : null} {body}
      </MessageBarBody>
      {showActions ? (
        <MessageBarActions>
          <Button size="small">Action</Button>
        </MessageBarActions>
      ) : null}
    </MessageBar>
  );
}

export function ReactMessageBarMatrix() {
  return (
    <table className="sb-matrix">
      <thead>
        <tr>
          <td />
          {MESSAGE_BAR_SHAPES.map((shape) => (
            <th key={shape} scope="col">
              {shape}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {MESSAGE_BAR_INTENTS.map((intent) => (
          <tr key={intent}>
            <th scope="row">{intent}</th>
            {MESSAGE_BAR_SHAPES.map((shape) => (
              <td key={shape} style={{ minWidth: '280px' }}>
                <MessageBar intent={intent} shape={shape}>
                  <MessageBarBody>
                    <MessageBarTitle>Descriptive title</MessageBarTitle> Message providing
                    information to the user.
                  </MessageBarBody>
                  <MessageBarActions>
                    <Button size="small">Action</Button>
                  </MessageBarActions>
                </MessageBar>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
