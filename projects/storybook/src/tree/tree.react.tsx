import {
  Avatar,
  Tree,
  TreeItem,
  TreeItemLayout,
  TreeItemPersonaLayout,
} from '@fluentui/react-components';
import type { TreeAppearanceOption, TreeSelectionModeOption, TreeSizeOption } from './tree-options';

export interface ReactTreePlaygroundProps {
  size: TreeSizeOption;
  appearance: TreeAppearanceOption;
  selectionMode: TreeSelectionModeOption;
}

export function ReactTreePlayground({ size, appearance, selectionMode }: ReactTreePlaygroundProps) {
  return (
    <Tree
      aria-label="Tree playground"
      size={size}
      appearance={appearance}
      selectionMode={selectionMode === 'none' ? undefined : selectionMode}
      defaultOpenItems={['src']}
    >
      <TreeItem itemType="branch" value="src">
        <TreeItemLayout>src</TreeItemLayout>
        <Tree>
          <TreeItem itemType="leaf" value="app">
            <TreeItemLayout>app.ts</TreeItemLayout>
          </TreeItem>
          <TreeItem itemType="leaf" value="main">
            <TreeItemLayout>main.ts</TreeItemLayout>
          </TreeItem>
        </Tree>
      </TreeItem>
      <TreeItem itemType="branch" value="docs">
        <TreeItemLayout>docs</TreeItemLayout>
        <Tree>
          <TreeItem itemType="leaf" value="readme">
            <TreeItemLayout>README.md</TreeItemLayout>
          </TreeItem>
        </Tree>
      </TreeItem>
      <TreeItem itemType="leaf" value="package">
        <TreeItemLayout>package.json</TreeItemLayout>
      </TreeItem>
    </Tree>
  );
}

export function ReactTreeMatrix() {
  return (
    <div className="sb-stack">
      <div className="sb-section">
        <span className="sb-section-label">Sizes (small / medium)</span>
        <Tree size="small" defaultOpenItems={['small-root']} aria-label="Small tree">
          <TreeItem itemType="branch" value="small-root">
            <TreeItemLayout>Small branch</TreeItemLayout>
            <Tree>
              <TreeItem itemType="leaf" value="small-leaf">
                <TreeItemLayout>Small leaf</TreeItemLayout>
              </TreeItem>
            </Tree>
          </TreeItem>
        </Tree>
        <Tree size="medium" defaultOpenItems={['med-root']} aria-label="Medium tree">
          <TreeItem itemType="branch" value="med-root">
            <TreeItemLayout>Medium branch</TreeItemLayout>
            <Tree>
              <TreeItem itemType="leaf" value="med-leaf">
                <TreeItemLayout>Medium leaf</TreeItemLayout>
              </TreeItem>
            </Tree>
          </TreeItem>
        </Tree>
      </div>

      <div className="sb-section">
        <span className="sb-section-label">Persona Layout</span>
        <Tree defaultOpenItems={['team']} aria-label="Persona tree">
          <TreeItem itemType="branch" value="team">
            <TreeItemLayout>Engineering</TreeItemLayout>
            <Tree>
              <TreeItem itemType="leaf" value="aoi">
                <TreeItemPersonaLayout
                  media={<Avatar name="Aoi Sato" size={32} />}
                  description="Staff Engineer"
                >
                  Aoi Sato
                </TreeItemPersonaLayout>
              </TreeItem>
            </Tree>
          </TreeItem>
        </Tree>
      </div>
    </div>
  );
}
