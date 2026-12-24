import { resolve } from 'node:path';
import { SchematicTestRunner, type UnitTestTree } from '@angular-devkit/schematics/testing';
import { beforeEach, describe, expect, it } from 'vitest';

// Runs against the built package so that the published collection is what gets verified.
const collectionPath = resolve(
  __dirname,
  '../../../../dist/ngx-fluentui-angular/schematics/collection.json',
);
const appConfigPath = '/projects/app/src/app/app.config.ts';

describe('ng-add', () => {
  let runner: SchematicTestRunner;
  let tree: UnitTestTree;

  const addApplication = (name: string, options: object = {}) =>
    runner.runExternalSchematic(
      '@schematics/angular',
      'application',
      { name, skipInstall: true, ...options },
      tree,
    );
  const ngAdd = (options: object = {}) => runner.runSchematic('ng-add', options, tree);
  const setCoreVersion = (version: string) => {
    const manifest = JSON.parse(tree.readContent('/package.json'));
    manifest.dependencies['@angular/core'] = version;
    tree.overwrite('/package.json', JSON.stringify(manifest));
  };
  const dependencies = () => JSON.parse(tree.readContent('/package.json')).dependencies;

  beforeEach(async () => {
    runner = new SchematicTestRunner('ngx-fluentui-angular', collectionPath);
    tree = await runner.runExternalSchematic('@schematics/angular', 'workspace', {
      name: 'workspace',
      version: '22.3.0',
      newProjectRoot: 'projects',
    });
    tree = await addApplication('app');
  });

  it.each([
    ['^22.4.1', '^22.4.0'],
    ['~22.3.2', '~22.3.0'],
    ['22.3.2', '~22.3.0'],
    ['next', '^22.3.0'],
  ])('derives the CDK and Aria range from @angular/core %s', async (core, expected) => {
    setCoreVersion(core);
    tree = await ngAdd();

    expect(dependencies()).toMatchObject({ '@angular/cdk': expected, '@angular/aria': expected });
    expect(runner.tasks.filter((task) => task.name === 'node-package')).toHaveLength(1);
  });

  it('keeps an existing CDK version', async () => {
    const manifest = JSON.parse(tree.readContent('/package.json'));
    manifest.dependencies['@angular/cdk'] = '22.3.4';
    tree.overwrite('/package.json', JSON.stringify(manifest));
    tree = await ngAdd();

    expect(dependencies()['@angular/cdk']).toBe('22.3.4');
  });

  it('registers provideFluentTheme(webLightTheme) in app.config.ts', async () => {
    tree = await ngAdd();

    const config = tree.readContent(appConfigPath);
    expect(config).toContain('provideFluentTheme(webLightTheme)');
    expect(config).toMatch(
      /import \{ provideFluentTheme, webLightTheme \} from ['"]@neko3cs\/ngx-fluentui-angular\/theme['"]/,
    );
  });

  it('registers the selected theme', async () => {
    tree = await ngAdd({ theme: 'teamsDarkTheme' });

    expect(tree.readContent(appConfigPath)).toContain('provideFluentTheme(teamsDarkTheme)');
  });

  it('registers the provider in the root module of NgModule applications', async () => {
    tree = await addApplication('legacy', { standalone: false });
    tree = await ngAdd({ project: 'legacy' });

    const module = tree.files.find(
      (f) => /^\/projects\/legacy\/.*module\.ts$/.test(f) && !f.includes('routing'),
    );
    expect(tree.readContent(module!)).toContain('provideFluentTheme(webLightTheme)');
  });

  it('does not register the provider twice', async () => {
    tree = await ngAdd();
    const config = tree.readContent(appConfigPath);
    tree = await ngAdd({ theme: 'webDarkTheme' });

    expect(tree.readContent(appConfigPath)).toBe(config);
  });

  it('only adds dependencies with skipTheme', async () => {
    const config = tree.readContent(appConfigPath);
    tree = await ngAdd({ skipTheme: true });

    expect(tree.readContent(appConfigPath)).toBe(config);
    expect(dependencies()).toHaveProperty('@angular/cdk');
  });

  it('asks for --project when the application is ambiguous or unknown', async () => {
    tree = await addApplication('other');

    await expect(ngAdd()).rejects.toThrow('--project');
    await expect(ngAdd({ project: 'missing' })).rejects.toThrow('"missing" is not an application');
  });
});
