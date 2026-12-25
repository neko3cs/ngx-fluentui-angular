import {
  Button,
  Toast,
  Toaster,
  type ToasterProps,
  ToastTitle,
  useId,
  useToastController,
} from '@fluentui/react-components';
import { TOAST_INTENTS } from './toast-options';

export type ReactToastPlaygroundProps = Required<
  Pick<ToasterProps, 'inline' | 'position' | 'timeout'>
>;

export function ReactToastPlayground(props: ReactToastPlaygroundProps) {
  const toasterId = useId('toaster');
  const { dispatchToast } = useToastController(toasterId);
  return (
    <div className="sb-toast">
      {TOAST_INTENTS.map((intent) => (
        <Button
          key={intent}
          onClick={() =>
            dispatchToast(
              <Toast>
                <ToastTitle>{intent}</ToastTitle>
              </Toast>,
              { intent },
            )
          }
        >
          {intent}
        </Button>
      ))}
      {/* The options of a toaster cannot be changed after it was created. */}
      <Toaster key={JSON.stringify(props)} toasterId={toasterId} {...props} />
    </div>
  );
}
