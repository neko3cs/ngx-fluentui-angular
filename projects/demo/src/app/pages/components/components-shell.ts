import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-components-shell',
  styleUrl: './components-shell.css',
  templateUrl: './components-shell.html',
})
export class ComponentsShell {
  protected readonly items = [
    { path: 'theme', label: 'Theme' },
    { path: 'button', label: 'Button' },
    { path: 'field', label: 'Field' },
    { path: 'input', label: 'Input' },
    { path: 'checkbox', label: 'Checkbox' },
    { path: 'dropdown', label: 'Dropdown' },
    { path: 'label', label: 'Label' },
    { path: 'text', label: 'Text' },
    { path: 'divider', label: 'Divider' },
    { path: 'link', label: 'Link' },
    { path: 'textarea', label: 'Textarea' },
    { path: 'switch', label: 'Switch' },
    { path: 'radio', label: 'Radio' },
    { path: 'slider', label: 'Slider' },
    { path: 'spinbutton', label: 'SpinButton' },
    { path: 'select', label: 'Select' },
    { path: 'combobox', label: 'Combobox' },
    { path: 'badge', label: 'Badge' },
    { path: 'avatar', label: 'Avatar' },
    { path: 'persona', label: 'Persona' },
    { path: 'image', label: 'Image' },
    { path: 'card', label: 'Card' },
    { path: 'spinner', label: 'Spinner' },
    { path: 'progress', label: 'ProgressBar' },
    { path: 'skeleton', label: 'Skeleton' },
    { path: 'message-bar', label: 'MessageBar' },
    { path: 'toast', label: 'Toast' },
    { path: 'tooltip', label: 'Tooltip' },
    { path: 'popover', label: 'Popover' },
    { path: 'dialog', label: 'Dialog' },
    { path: 'drawer', label: 'Drawer' },
    { path: 'breadcrumb', label: 'Breadcrumb' },
    { path: 'tabs', label: 'TabList' },
    { path: 'menu', label: 'Menu' },
  ];
}
