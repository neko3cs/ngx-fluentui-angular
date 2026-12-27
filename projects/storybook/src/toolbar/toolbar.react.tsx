import {
  Toolbar,
  ToolbarButton,
  ToolbarDivider,
  ToolbarGroup,
  ToolbarRadioButton,
  ToolbarRadioGroup,
  ToolbarToggleButton,
} from '@fluentui/react-components';

export interface ReactToolbarPlaygroundProps {
  size: 'small' | 'medium' | 'large';
  vertical: boolean;
}

export function ReactToolbarPlayground({ size, vertical }: ReactToolbarPlaygroundProps) {
  return (
    <Toolbar
      size={size}
      vertical={vertical}
      defaultCheckedValues={{ textOptions: ['bold'], align: ['left'] }}
      aria-label="Formatting"
    >
      <ToolbarButton appearance="primary">Save</ToolbarButton>
      <ToolbarButton>Undo</ToolbarButton>
      <ToolbarDivider />
      <ToolbarGroup>
        <ToolbarToggleButton name="textOptions" value="bold">
          Bold
        </ToolbarToggleButton>
        <ToolbarToggleButton name="textOptions" value="italic">
          Italic
        </ToolbarToggleButton>
      </ToolbarGroup>
      <ToolbarDivider />
      <ToolbarRadioGroup>
        <ToolbarRadioButton name="align" value="left">
          Left
        </ToolbarRadioButton>
        <ToolbarRadioButton name="align" value="center">
          Center
        </ToolbarRadioButton>
        <ToolbarRadioButton name="align" value="right">
          Right
        </ToolbarRadioButton>
      </ToolbarRadioGroup>
    </Toolbar>
  );
}

export function ReactToolbarMatrix() {
  return (
    <div className="sb-stack">
      <div className="sb-section">
        <span className="sb-section-label">Sizes (small / medium / large)</span>
        <Toolbar size="small">
          <ToolbarButton>Small 1</ToolbarButton>
          <ToolbarDivider />
          <ToolbarButton>Small 2</ToolbarButton>
        </Toolbar>
        <Toolbar size="medium">
          <ToolbarButton>Medium 1</ToolbarButton>
          <ToolbarDivider />
          <ToolbarButton>Medium 2</ToolbarButton>
        </Toolbar>
        <Toolbar size="large">
          <ToolbarButton>Large 1</ToolbarButton>
          <ToolbarDivider />
          <ToolbarButton>Large 2</ToolbarButton>
        </Toolbar>
      </div>

      <div className="sb-section">
        <span className="sb-section-label">Vertical</span>
        <Toolbar vertical>
          <ToolbarButton>Top</ToolbarButton>
          <ToolbarDivider />
          <ToolbarButton>Bottom</ToolbarButton>
        </Toolbar>
      </div>
    </div>
  );
}
