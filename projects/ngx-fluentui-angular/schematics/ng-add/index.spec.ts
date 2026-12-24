import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { SchematicTestRunner, type UnitTestTree } from '@angular-devkit/schematics/testing';
import { beforeEach, describe, expect, it } from 'vitest';

// Runs against the built package so that the published collection is what gets verified.
const collectionPath = resolve(
  __dirname,
  '../../../../dist/ngx-fluentui-angular/schematics/collection.json',
);
const { peerDependencies } = JSON.parse(
  readFileSync(resolve(collectionPath, '../../package.json'), 'utf8'),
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
  const addDependencies = (added: Record<string, string>) => {
    const manifest = JSON.parse(tree.readContent('/package.json'));
    Object.assign(manifest.dependencies, added);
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

  it('adds CDK and Aria in the peer dependency range of the library', async () => {
    tree = await ngAdd();

    expect(dependencies()).toMatchObject({
      '@angular/cdk': peerDependencies['@angular/cdk'],
      '@angular/aria': peerDependencies['@angular/aria'],
    });
    expect(runner.tasks.filter((task) => task.name === 'node-package')).toHaveLength(1);
  });

  it('aligns Aria with the installed version of an existing CDK', async () => {
    addDependencies({ '@angular/cdk': '^22.3.0' });
    tree.create('/node_modules/@angular/cdk/package.json', '{ "version": "22.3.4" }');
    tree = await ngAdd();

    expect(dependencies()).toMatchObject({ '@angular/cdk': '^22.3.0', '@angular/aria': '22.3.4' });
  });

  it('reuses the CDK range for Aria when the installed version is unknown', async () => {
    addDependencies({ '@angular/cdk': '~22.3.1' });
    tree = await ngAdd();

    expect(dependencies()).toMatchObject({ '@angular/cdk': '~22.3.1', '@angular/aria': '~22.3.1' });
  });

  it('keeps an existing Aria version', async () => {
    addDependencies({ '@angular/cdk': '22.3.4', '@angular/aria': '22.3.4' });
    tree = await ngAdd();

    expect(dependencies()).toMatchObject({ '@angular/cdk': '22.3.4', '@angular/aria': '22.3.4' });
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

  it('ignores commented-out registrations and files that are not UTF-8', async () => {
    tree.create(
      '/projects/app/src/app/notes.ts',
      [
        "// import { provideFluentTheme, webLightTheme } from '@neko3cs/ngx-fluentui-angular/theme';",
        '// provideFluentTheme(webLightTheme)',
      ].join('\n'),
    );
    tree.create('/projects/app/src/app/legacy.ts', Buffer.from([0x2f, 0x2f, 0x82, 0xa0]));
    tree = await ngAdd();

    expect(tree.readContent(appConfigPath)).toContain('provideFluentTheme(webLightTheme)');
  });

  it('still adds dependencies and explains the manual setup when main.ts is not standard', async () => {
    const main = 'startApplication();\n';
    tree.overwrite('/projects/app/src/main.ts', main);
    const warnings: string[] = [];
    runner.logger.subscribe(({ level, message }) => {
      if (level === 'warn') warnings.push(message);
    });
    tree = await ngAdd();

    expect(dependencies()).toHaveProperty('@angular/cdk');
    expect(tree.readContent('/projects/app/src/main.ts')).toBe(main);
    expect(warnings.join('\n')).toContain('providers: [provideFluentTheme(webLightTheme)]');
  });

  it('configures the only application of a workspace that also contains a library', async () => {
    tree = await runner.runExternalSchematic(
      '@schematics/angular',
      'library',
      { name: 'lib', skipInstall: true },
      tree,
    );
    tree = await ngAdd();

    expect(tree.readContent(appConfigPath)).toContain('provideFluentTheme(webLightTheme)');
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
