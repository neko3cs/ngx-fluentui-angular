import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'ngx-fluentui-angular — Fluent 2 UI Components for Angular',
    loadComponent: () => import('./pages/home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'components',
    loadComponent: () =>
      import('./pages/components/components-shell').then((m) => m.ComponentsShell),
    children: [
      { path: '', redirectTo: 'theme', pathMatch: 'full' },
      {
        path: 'theme',
        title: 'Theme — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/theme-demo.page').then((m) => m.ThemeDemoPage),
      },
      {
        path: 'button',
        title: 'Button — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/button-demo.page').then((m) => m.ButtonDemoPage),
      },
      {
        path: 'field',
        title: 'Field — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/field-demo.page').then((m) => m.FieldDemoPage),
      },
      {
        path: 'input',
        title: 'Input — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/input-demo.page').then((m) => m.InputDemoPage),
      },
      {
        path: 'checkbox',
        title: 'Checkbox — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/checkbox-demo.page').then((m) => m.CheckboxDemoPage),
      },
      {
        path: 'dropdown',
        title: 'Dropdown — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/dropdown-demo.page').then((m) => m.DropdownDemoPage),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
