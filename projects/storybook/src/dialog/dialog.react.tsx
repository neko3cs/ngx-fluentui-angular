import {
  Button,
  Dialog,
  DialogActions,
  DialogBody,
  DialogContent,
  type DialogProps,
  DialogSurface,
  DialogTitle,
  DialogTrigger,
  Input,
} from '@fluentui/react-components';

export interface ReactDialogPlaygroundProps extends Required<
  Pick<DialogProps, 'modalType' | 'unmountOnClose'>
> {
  cancelEscape: boolean;
  paragraphs: number;
}

export function ReactDialogPlayground({
  cancelEscape,
  paragraphs,
  ...props
}: ReactDialogPlaygroundProps) {
  return (
    <Dialog
      {...props}
      onOpenChange={(event, data) => {
        if (cancelEscape && data.type === 'escapeKeyDown') {
          event.preventDefault();
        }
      }}
    >
      <DialogTrigger>
        <Button>Open</Button>
      </DialogTrigger>
      <DialogSurface>
        <DialogBody>
          <DialogTitle>Dialog title</DialogTitle>
          <DialogContent>
            <Input aria-label="Name" />
            {Array.from({ length: paragraphs }, (_, index) => (
              <p key={index}>Paragraph {index + 1}</p>
            ))}
          </DialogContent>
          <DialogActions>
            <DialogTrigger>
              <Button>Close</Button>
            </DialogTrigger>
            <Button appearance="primary">Do something</Button>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
}
