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

  it('依存関係が未設定のとき、ライブラリの peerDependencies 範囲で CDK と Aria を追加する', async () => {
    tree = await ngAdd();

    expect(dependencies()).toMatchObject({
      '@angular/cdk': peerDependencies['@angular/cdk'],
      '@angular/aria': peerDependencies['@angular/aria'],
    });
    expect(runner.tasks.filter((task) => task.name === 'node-package')).toHaveLength(1);
  });

  it.each<{
    name: string;
    initial: Record<string, string>;
    installedCdk?: string;
    expected: Record<string, string>;
  }>([
    {
      name: '既存の CDK がインストール済みの場合、そのバージョンに合わせて Aria を追加する',
      initial: { '@angular/cdk': '^22.3.0' },
      installedCdk: '22.3.4',
      expected: { '@angular/cdk': '^22.3.0', '@angular/aria': '22.3.4' },
    },
    {
      name: '既存 CDK のインストール済みバージョンが不明な場合、CDK のバージョン範囲を Aria に再利用する',
      initial: { '@angular/cdk': '~22.3.1' },
      expected: { '@angular/cdk': '~22.3.1', '@angular/aria': '~22.3.1' },
    },
    {
      name: 'Aria がすでに設定されている場合、既存のバージョンを維持する',
      initial: { '@angular/cdk': '22.3.4', '@angular/aria': '22.3.4' },
      expected: { '@angular/cdk': '22.3.4', '@angular/aria': '22.3.4' },
    },
  ])('$name', async ({ initial, installedCdk, expected }) => {
    addDependencies(initial);
    if (installedCdk) {
      tree.create('/node_modules/@angular/cdk/package.json', `{ "version": "${installedCdk}" }`);
    }
    tree = await ngAdd();

    expect(dependencies()).toMatchObject(expected);
  });

  it('デフォルト実行時、app.config.ts に provideFluentTheme(webLightTheme) を登録する', async () => {
    tree = await ngAdd();

    const config = tree.readContent(appConfigPath);
    expect(config).toContain('provideFluentTheme(webLightTheme)');
    expect(config).toMatch(
      /import \{ provideFluentTheme, webLightTheme \} from ['"]@neko3cs\/ngx-fluentui-angular\/theme['"]/,
    );
  });

  it('theme オプション指定時、選択したテーマを登録する', async () => {
    tree = await ngAdd({ theme: 'teamsDarkTheme' });

    expect(tree.readContent(appConfigPath)).toContain('provideFluentTheme(teamsDarkTheme)');
  });

  it('NgModule アプリケーションのとき、ルートモジュールにプロバイダーを登録する', async () => {
    tree = await addApplication('legacy', { standalone: false });
    tree = await ngAdd({ project: 'legacy' });

    const module = tree.files.find(
      (f) => /^\/projects\/legacy\/.*module\.ts$/.test(f) && !f.includes('routing'),
    );
    expect(tree.readContent(module!)).toContain('provideFluentTheme(webLightTheme)');
  });

  it('再実行時、プロバイダーを重複登録しない', async () => {
    tree = await ngAdd();
    const config = tree.readContent(appConfigPath);
    tree = await ngAdd({ theme: 'webDarkTheme' });

    expect(tree.readContent(appConfigPath)).toBe(config);
  });

  it('コメントアウト済みの登録と非 UTF-8 ファイルを無視してプロバイダーを登録する', async () => {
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

  it('main.ts が標準構成でないとき、依存関係を追加しつつ手動セットアップ手順を警告する', async () => {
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

  it('ライブラリを含むワークスペースで唯一のアプリケーションを自動構成する', async () => {
    tree = await runner.runExternalSchematic(
      '@schematics/angular',
      'library',
      { name: 'lib', skipInstall: true },
      tree,
    );
    tree = await ngAdd();

    expect(tree.readContent(appConfigPath)).toContain('provideFluentTheme(webLightTheme)');
  });

  it('skipTheme 指定時、テーマ登録を行わず依存関係のみ追加する', async () => {
    const config = tree.readContent(appConfigPath);
    tree = await ngAdd({ skipTheme: true });

    expect(tree.readContent(appConfigPath)).toBe(config);
    expect(dependencies()).toHaveProperty('@angular/cdk');
  });

  it('対象アプリケーションが曖昧または存在しないとき、--project 指定を促すエラーを投げる', async () => {
    tree = await addApplication('other');

    await expect(ngAdd()).rejects.toThrow('--project');
    await expect(ngAdd({ project: 'missing' })).rejects.toThrow('"missing" is not an application');
  });
});
