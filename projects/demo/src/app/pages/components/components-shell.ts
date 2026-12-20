import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-components-shell',
  styles: `
    .shell {
      display: grid;
      grid-template-columns: 200px minmax(0, 1fr);
      gap: var(--spacingHorizontalXXL);
    }

    .sidebar ul {
      position: sticky;
      top: var(--spacingVerticalL);
      display: flex;
      flex-direction: column;
      gap: var(--spacingVerticalXS);
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .sidebar a {
      display: block;
      padding: var(--spacingVerticalS) var(--spacingHorizontalM);
      border-radius: var(--borderRadiusMedium);
      color: var(--colorNeutralForeground2);
      text-decoration: none;
    }

    .sidebar a:hover {
      background: var(--colorNeutralBackground2Hover);
    }

    .sidebar a.active {
      background: var(--colorNeutralBackground2Selected);
      color: var(--colorNeutralForeground1);
      font-weight: var(--fontWeightSemibold);
      box-shadow: inset 3px 0 0 var(--colorBrandBackground);
    }

    @media (max-width: 768px) {
      .shell {
        grid-template-columns: minmax(0, 1fr);
      }

      .sidebar ul {
        position: static;
        flex-direction: row;
        flex-wrap: wrap;
      }
    }
  `,
  template: `
    <div class="shell">
      <nav class="sidebar" aria-label="Components">
        <ul>
          @for (item of items; track item.path) {
            <li>
              <a [routerLink]="item.path" routerLinkActive="active" ariaCurrentWhenActive="page">{{
                item.label
              }}</a>
            </li>
          }
        </ul>
      </nav>
      <div class="content">
        <router-outlet />
      </div>
    </div>
  `,
})
export class ComponentsShell {
  protected readonly items = [
    { path: 'theme', label: 'Theme' },
    { path: 'button', label: 'Button' },
    { path: 'field', label: 'Field' },
    { path: 'input', label: 'Input' },
    { path: 'checkbox', label: 'Checkbox' },
    { path: 'dropdown', label: 'Dropdown' },
  ];
}
