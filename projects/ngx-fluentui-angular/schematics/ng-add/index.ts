import { type Rule, SchematicsException, type Tree, chain } from '@angular-devkit/schematics';
import {
  ExistingBehavior,
  type ProjectDefinition,
  addDependency,
  addRootProvider,
  readWorkspace,
} from '@schematics/angular/utility';
import { getDependency } from '@schematics/angular/utility/dependency';
import type { Schema } from './schema';

const THEME_ENTRY_POINT = '@neko3cs/ngx-fluentui-angular/theme';

/** Used when the version of `@angular/core` cannot be read from the application's package.json. */
const FALLBACK_ANGULAR_RANGE = '^22.3.0';

/** Adds the Angular peer dependencies and registers `provideFluentTheme()` in the application. */
export default function ngAdd(options: Schema): Rule {
  return async (tree) => {
    const range = getAngularRange(tree);
    const rules = ['@angular/cdk', '@angular/aria'].map((name) =>
      addDependency(name, range, { existing: ExistingBehavior.Skip }),
    );
    if (!options.skipTheme) {
      rules.push(await setupTheme(tree, options));
    }
    return chain(rules);
  };
}

/**
 * Derives the CDK / Aria range from `@angular/core`. The patch is reset to 0 because the
 * components repository releases patches independently from the framework.
 */
function getAngularRange(tree: Tree): string {
  const core = getDependency(tree, '@angular/core')?.version ?? '';
  const match = /^([~^]?)(\d+)\.(\d+)\.\d+/.exec(core);
  return match ? `${match[1] || '~'}${match[2]}.${match[3]}.0` : FALLBACK_ANGULAR_RANGE;
}

async function setupTheme(tree: Tree, options: Schema): Promise<Rule> {
  const { name, project } = await getApplication(tree, options.project);
  const configuredFile = findFileProvidingTheme(tree, project);
  if (configuredFile) {
    return (_, context) =>
      context.logger.info(`provideFluentTheme() is already used in ${configuredFile}. Skipping.`);
  }
  return addRootProvider(
    name,
    ({ code, external }) =>
      code`${external('provideFluentTheme', THEME_ENTRY_POINT)}(${external(options.theme, THEME_ENTRY_POINT)})`,
  );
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
      tree.readText(path).includes('provideFluentTheme(')
    ) {
      result = path;
    }
  });
  return result;
}
