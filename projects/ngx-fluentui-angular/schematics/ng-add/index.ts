import {
  type Rule,
  SchematicsException,
  type Tree,
  callRule,
  chain,
} from '@angular-devkit/schematics';
import {
  type ProjectDefinition,
  addDependency,
  addRootProvider,
  readWorkspace,
} from '@schematics/angular/utility';
import { getDependency } from '@schematics/angular/utility/dependency';
import type { Schema } from './schema';

const THEME_ENTRY_POINT = '@neko3cs/ngx-fluentui-angular/theme';

/** Peer dependency ranges of the package that contains this schematic. */
const { peerDependencies } = require('../../package.json') as {
  peerDependencies: Record<'@angular/aria' | '@angular/cdk', string>;
};

/** Adds the Angular peer dependencies and registers `provideFluentTheme()` in the application. */
export default function ngAdd(options: Schema): Rule {
  return async (tree) => {
    const rules = addPeerDependencies(tree);
    if (!options.skipTheme) {
      rules.push(await setupTheme(tree, options));
    }
    return chain(rules);
  };
}

function addPeerDependencies(tree: Tree): Rule[] {
  const cdk = getDependency(tree, '@angular/cdk');
  const rules: Rule[] = [];
  if (!cdk) {
    rules.push(addDependency('@angular/cdk', peerDependencies['@angular/cdk']));
  }
  if (!getDependency(tree, '@angular/aria')) {
    // Each Aria release requires the exact same CDK version, so follow the CDK already in use.
    const range = cdk
      ? (getInstalledVersion(tree, '@angular/cdk') ?? cdk.version)
      : peerDependencies['@angular/aria'];
    rules.push(addDependency('@angular/aria', range));
  }
  return rules;
}

function getInstalledVersion(tree: Tree, name: string): string | undefined {
  const path = `/node_modules/${name}/package.json`;
  return tree.exists(path) ? (tree.readJson(path) as { version: string }).version : undefined;
}

async function setupTheme(tree: Tree, options: Schema): Promise<Rule> {
  const { name, project } = await getApplication(tree, options.project);
  const configuredFile = findFileProvidingTheme(tree, project);
  if (configuredFile) {
    return (_, context) =>
      context.logger.info(`provideFluentTheme() is already used in ${configuredFile}. Skipping.`);
  }
  return registerTheme(name, options.theme);
}

/** Registers the provider, or explains how to do it when the bootstrap code cannot be analyzed. */
function registerTheme(projectName: string, theme: Schema['theme']): Rule {
  const rule = addRootProvider(
    projectName,
    ({ code, external }) =>
      code`${external('provideFluentTheme', THEME_ENTRY_POINT)}(${external(theme, THEME_ENTRY_POINT)})`,
  );
  return async (tree, context) => {
    try {
      // Work on a branch so that a failure does not leave partial edits behind.
      const result = await new Promise<Tree>((resolve, reject) => {
        callRule(rule, tree.branch(), context).subscribe({ next: resolve, error: reject });
      });
      return () => result;
    } catch (error) {
      context.logger.warn(
        [
          `Could not register provideFluentTheme() in "${projectName}": ${error instanceof Error ? error.message : error}`,
          'Add it to the providers of your application manually:',
          `  import { provideFluentTheme, ${theme} } from '${THEME_ENTRY_POINT}';`,
          `  providers: [provideFluentTheme(${theme})]`,
        ].join('\n'),
      );
      return;
    }
  };
}

async function getApplication(
  tree: Tree,
  requestedName: string | undefined,
): Promise<{ name: string; project: ProjectDefinition }> {
  const { projects } = await readWorkspace(tree);
  const applications = [...projects].filter(
    ([, project]) => project.extensions['projectType'] === 'application',
  );
  const candidates = requestedName
    ? applications.filter(([name]) => name === requestedName)
    : applications;
  if (candidates.length !== 1) {
    const reason = requestedName
      ? `Project "${requestedName}" is not an application in this workspace.`
      : 'Could not determine which application to configure.';
    throw new SchematicsException(
      `${reason} Specify one with --project, or use --skip-theme to only add the dependencies.`,
    );
  }
  const [name, project] = candidates[0];
  return { name, project };
}

function findFileProvidingTheme(tree: Tree, project: ProjectDefinition): string | undefined {
  let result: string | undefined;
  tree.getDir(project.sourceRoot ?? `${project.root}/src`).visit((path) => {
    if (
      !result &&
      path.endsWith('.ts') &&
      !path.endsWith('.spec.ts') &&
      // `readText()` throws on files that are not valid UTF-8.
      providesTheme(tree.read(path)?.toString() ?? '')
    ) {
      result = path;
    }
  });
  return result;
}

/** Requires both the import and a call, neither of them on a commented-out line. */
function providesTheme(source: string): boolean {
  return (
    /^\s*import\s*\{[^}]*\bprovideFluentTheme\b[^}]*\}\s*from\s*['"]@neko3cs\/ngx-fluentui-angular(\/theme)?['"]/m.test(
      source,
    ) && /^(?!\s*(?:\/\/|\/?\*)).*\bprovideFluentTheme\(/m.test(source)
  );
}
