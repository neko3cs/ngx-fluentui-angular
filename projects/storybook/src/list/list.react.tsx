import { List, ListItem } from '@fluentui/react-components';
import {
  LIST_SAMPLE_ITEMS,
  type ListNavigationModeOption,
  type ListSelectionModeOption,
} from './list-options';

export interface ReactListPlaygroundProps {
  selectionMode: ListSelectionModeOption;
  navigationMode: ListNavigationModeOption;
}

export function ReactListPlayground({ selectionMode, navigationMode }: ReactListPlaygroundProps) {
  return (
    <List
      selectionMode={selectionMode === 'none' ? undefined : selectionMode}
      navigationMode={navigationMode === 'none' ? undefined : navigationMode}
      defaultSelectedItems={selectionMode === 'none' ? undefined : ['design']}
      aria-label="List playground"
    >
      {LIST_SAMPLE_ITEMS.map((item) => (
        <ListItem key={item.value} value={item.value} disabledSelection={item.disabled}>
          {item.label}
        </ListItem>
      ))}
    </List>
  );
}

export function ReactListMatrix() {
  return (
    <div className="sb-stack">
      <div className="sb-section">
        <span className="sb-section-label">Static List (role="list")</span>
        <List aria-label="Static list">
          {LIST_SAMPLE_ITEMS.map((item) => (
            <ListItem key={item.value} value={item.value}>
              {item.label}
            </ListItem>
          ))}
        </List>
      </div>

      <div className="sb-section">
        <span className="sb-section-label">Multiselect List (role="listbox")</span>
        <List
          selectionMode="multiselect"
          defaultSelectedItems={['design']}
          aria-label="Multiselect list"
        >
          {LIST_SAMPLE_ITEMS.map((item) => (
            <ListItem key={item.value} value={item.value} disabledSelection={item.disabled}>
              {item.label}
            </ListItem>
          ))}
        </List>
      </div>
    </div>
  );
}
