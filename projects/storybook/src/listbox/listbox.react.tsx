import { Listbox, type ListboxProps, Option } from '@fluentui/react-components';
import { DROPDOWN_OPTIONS } from '../dropdown/dropdown-options';

export type ReactListboxPlaygroundProps = Pick<ListboxProps, 'multiselect' | 'disableAutoFocus'>;

export function ReactListboxPlayground(props: ReactListboxPlaygroundProps) {
  return (
    // Starts over when a prop changes that is only read once, like the Angular version.
    <Listbox key={JSON.stringify(props)} {...props} aria-label="Listbox">
      {DROPDOWN_OPTIONS.map(({ value, text, disabled }) => (
        <Option key={value} value={value} disabled={disabled}>
          {text}
        </Option>
      ))}
    </Listbox>
  );
}
