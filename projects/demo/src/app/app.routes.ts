import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'ngx-fluentui-angular — Fluent 2 UI Components for Angular',
    loadComponent: () => import('./pages/home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'docs',
    loadComponent: () => import('./pages/docs/docs-shell').then((m) => m.DocsShell),
    children: [
      { path: '', redirectTo: 'quick-start', pathMatch: 'full' },
      {
        path: 'quick-start',
        title: 'Quick Start — ngx-fluentui-angular',
        loadComponent: () => import('./pages/docs/quick-start.page').then((m) => m.QuickStartPage),
      },
      {
        path: 'theming',
        title: 'Theming — ngx-fluentui-angular',
        loadComponent: () => import('./pages/docs/theming.page').then((m) => m.ThemingPage),
      },
      {
        path: 'signal-forms',
        title: 'Signal Forms — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/docs/signal-forms.page').then((m) => m.SignalFormsPage),
      },
      {
        path: 'accessibility',
        title: 'Accessibility — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/docs/accessibility.page').then((m) => m.AccessibilityPage),
      },
    ],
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
      {
        path: 'label',
        title: 'Label — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/label-demo.page').then((m) => m.LabelDemoPage),
      },
      {
        path: 'text',
        title: 'Text — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/text-demo.page').then((m) => m.TextDemoPage),
      },
      {
        path: 'divider',
        title: 'Divider — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/divider-demo.page').then((m) => m.DividerDemoPage),
      },
      {
        path: 'link',
        title: 'Link — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/link-demo.page').then((m) => m.LinkDemoPage),
      },
      {
        path: 'textarea',
        title: 'Textarea — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/textarea-demo.page').then((m) => m.TextareaDemoPage),
      },
      {
        path: 'switch',
        title: 'Switch — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/switch-demo.page').then((m) => m.SwitchDemoPage),
      },
      {
        path: 'radio',
        title: 'Radio — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/radio-demo.page').then((m) => m.RadioDemoPage),
      },
      {
        path: 'slider',
        title: 'Slider — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/slider-demo.page').then((m) => m.SliderDemoPage),
      },
      {
        path: 'spinbutton',
        title: 'SpinButton — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/spinbutton-demo.page').then((m) => m.SpinbuttonDemoPage),
      },
      {
        path: 'select',
        title: 'Select — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/select-demo.page').then((m) => m.SelectDemoPage),
      },
      {
        path: 'combobox',
        title: 'Combobox — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/combobox-demo.page').then((m) => m.ComboboxDemoPage),
      },
      {
        path: 'calendar',
        title: 'Calendar — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/calendar-demo.page').then((m) => m.CalendarDemoPage),
      },
      {
        path: 'datepicker',
        title: 'DatePicker — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/datepicker-demo.page').then((m) => m.DatePickerDemoPage),
      },
      {
        path: 'timepicker',
        title: 'TimePicker — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/timepicker-demo.page').then((m) => m.TimePickerDemoPage),
      },
      {
        path: 'search',
        title: 'SearchBox — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/search-demo.page').then((m) => m.SearchDemoPage),
      },
      {
        path: 'infolabel',
        title: 'InfoLabel — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/infolabel-demo.page').then((m) => m.InfoLabelDemoPage),
      },
      {
        path: 'rating',
        title: 'Rating — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/rating-demo.page').then((m) => m.RatingDemoPage),
      },
      {
        path: 'color-picker',
        title: 'ColorPicker — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/color-picker-demo.page').then((m) => m.ColorPickerDemoPage),
      },
      {
        path: 'swatch-picker',
        title: 'SwatchPicker — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/swatch-picker-demo.page').then((m) => m.SwatchPickerDemoPage),
      },
      {
        path: 'tag-picker',
        title: 'TagPicker — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/tag-picker-demo.page').then((m) => m.TagPickerDemoPage),
      },
      {
        path: 'badge',
        title: 'Badge — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/badge-demo.page').then((m) => m.BadgeDemoPage),
      },
      {
        path: 'avatar',
        title: 'Avatar — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/avatar-demo.page').then((m) => m.AvatarDemoPage),
      },
      {
        path: 'persona',
        title: 'Persona — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/persona-demo.page').then((m) => m.PersonaDemoPage),
      },
      {
        path: 'image',
        title: 'Image — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/image-demo.page').then((m) => m.ImageDemoPage),
      },
      {
        path: 'card',
        title: 'Card — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/card-demo.page').then((m) => m.CardDemoPage),
      },
      {
        path: 'spinner',
        title: 'Spinner — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/spinner-demo.page').then((m) => m.SpinnerDemoPage),
      },
      {
        path: 'progress',
        title: 'ProgressBar — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/progress-demo.page').then((m) => m.ProgressDemoPage),
      },
      {
        path: 'skeleton',
        title: 'Skeleton — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/skeleton-demo.page').then((m) => m.SkeletonDemoPage),
      },
      {
        path: 'tags',
        title: 'Tag — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/tags-demo.page').then((m) => m.TagsDemoPage),
      },
      {
        path: 'accordion',
        title: 'Accordion — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/accordion-demo.page').then((m) => m.AccordionDemoPage),
      },
      {
        path: 'carousel',
        title: 'Carousel — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/carousel-demo.page').then((m) => m.CarouselDemoPage),
      },
      {
        path: 'message-bar',
        title: 'MessageBar — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/message-bar-demo.page').then((m) => m.MessageBarDemoPage),
      },
      {
        path: 'toast',
        title: 'Toast — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/toast-demo.page').then((m) => m.ToastDemoPage),
      },
      {
        path: 'tooltip',
        title: 'Tooltip — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/tooltip-demo.page').then((m) => m.TooltipDemoPage),
      },
      {
        path: 'popover',
        title: 'Popover — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/popover-demo.page').then((m) => m.PopoverDemoPage),
      },
      {
        path: 'dialog',
        title: 'Dialog — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/dialog-demo.page').then((m) => m.DialogDemoPage),
      },
      {
        path: 'drawer',
        title: 'Drawer — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/drawer-demo.page').then((m) => m.DrawerDemoPage),
      },
      {
        path: 'teaching-popover',
        title: 'TeachingPopover — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/teaching-popover-demo.page').then(
            (m) => m.TeachingPopoverDemoPage,
          ),
      },
      {
        path: 'breadcrumb',
        title: 'Breadcrumb — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/breadcrumb-demo.page').then((m) => m.BreadcrumbDemoPage),
      },
      {
        path: 'tabs',
        title: 'TabList — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/tabs-demo.page').then((m) => m.TabsDemoPage),
      },
      {
        path: 'menu',
        title: 'Menu — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/menu-demo.page').then((m) => m.MenuDemoPage),
      },
      {
        path: 'nav',
        title: 'Nav — ngx-fluentui-angular',
        loadComponent: () => import('./pages/components/nav-demo.page').then((m) => m.NavDemoPage),
      },
      {
        path: 'toolbar',
        title: 'Toolbar — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/toolbar-demo.page').then((m) => m.ToolbarDemoPage),
      },
      {
        path: 'overflow',
        title: 'Overflow — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/overflow-demo.page').then((m) => m.OverflowDemoPage),
      },
      {
        path: 'table',
        title: 'Table — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/table-demo.page').then((m) => m.TableDemoPage),
      },
      {
        path: 'tree',
        title: 'Tree — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/tree-demo.page').then((m) => m.TreeDemoPage),
      },
      {
        path: 'list',
        title: 'List — ngx-fluentui-angular',
        loadComponent: () =>
          import('./pages/components/list-demo.page').then((m) => m.ListDemoPage),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
