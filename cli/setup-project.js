const {
  execShellCommand,
  runCommand,
  escapeShellArg,
} = require('./utils.js');
const { consola } = require('consola');
const fs = require('fs-extra');
const ProjectFilesManager = require('./project-files-manager.js');

/**
 * @type {ProjectFilesManager}
 */
let projectFilesManager;

const DEFAULT_BRANCH = 'develop';
const ADDITIONAL_BRANCHES = ['qa', 'main'];

const hasGitIdentity = async (options) => {
  const name = await execShellCommand('git config user.name || true', options);
  const email = await execShellCommand('git config user.email || true', options);
  return Boolean(name.trim() && email.trim());
};

<<<<<<< HEAD
// Branches can only be created once a commit exists, so the initial commit
// happens before renaming the current branch and branching off it.
const initializeProjectRepository = async (projectName) => {
  const options = { cwd: projectName };

  await execShellCommand('git init', options);
  await execShellCommand('git add -A', options);

  const identityFlags = (await hasGitIdentity(options))
    ? ''
    : '-c user.name="Rootstrap Template" -c user.email="template@rootstrap.com"';
  await execShellCommand(
    `git ${identityFlags} commit -m "chore: initial commit from Rootstrap React Native template"`,
    options,
  );
  await execShellCommand(`git branch -M ${DEFAULT_BRANCH}`, options);

  for (const branch of ADDITIONAL_BRANCHES) {
    await execShellCommand(`git branch ${branch}`, options);
  }
};

const installDependencies = async (projectName) => {
  const escapedProjectName = escapeShellArg(projectName);
  await runCommand(`cd ${escapedProjectName} && pnpm install`, {
    loading: 'Installing project dependencies',
=======
const installDeps = async (projectName) => {
  await runCommand(`cd ${projectName} && bun install`, {
    loading: 'Installing  project dependencies',
>>>>>>> 004452d
    success: 'Dependencies installed',
    error: 'Failed to install dependencies, Make sure you have bun installed: https://bun.sh/docs/installation',
  });
};

const installPushgate = async (projectName) => {
  consola.start('Installing Pushgate pre-push hook');
  try {
    const escapedProjectName = escapeShellArg(projectName);
    await execShellCommand(
      `cd ${escapedProjectName} && curl -fsSL https://raw.githubusercontent.com/rootstrap/ai-pushgate/main/install.sh | bash`
    );
    consola.success('Pushgate pre-push hook installed');
  } catch (error) {
    consola.warn(
      'Could not auto-install Pushgate. Run installer manually from the project root.',
      error
    );
  }
};

const removeUnrelatedFiles = () => {
  projectFilesManager.removeFiles([
    '.git',
    'README.md',
    'docs',
    '.github/workflows/deploy-docs.yml',
    'cli',
    '.github/workflows/deploy-cli.yml',
    'LICENSE',
    // Only read from the template release by the sync-with-template workflow
    '.appignore',
  ]);
};

// Update package.json infos, name and set version to 0.0.1 + add initial version to rsMetadata
const updatePackageJson = (projectName) => {
  const packageJsonPath =
    projectFilesManager.getAbsoluteFilePath('package.json');

  const packageJson = fs.readJsonSync(packageJsonPath);
  packageJson.rsMetadata = { templateVersion: packageJson.version };
  packageJson.version = '0.0.1';
  packageJson.name = projectName?.toLowerCase();
  packageJson.repository = {
    type: 'git',
    url: 'git+https://github.com/user/repo-name.git',
  };

  const appReleaseScript = packageJson.scripts['app-release'];
  packageJson.scripts['app-release'] = appReleaseScript.replace(
    'template',
    projectName,
  );
  fs.writeJsonSync(packageJsonPath, packageJson, { spaces: 2 });
};

<<<<<<< HEAD
const updateProjectConfig = (projectName) => {
  projectFilesManager.replaceFilesContent([
    {
      fileName: 'env.js',
      replacements: [
        {
          searchValue: /RootstrapApp/gi,
          replaceValue: projectName,
        },
        {
          searchValue: /com.rootstrap/gi,
          replaceValue: `com.${projectName.toLowerCase()}`,
        },
        {
          searchValue: /rsdevs/gi,
          replaceValue: 'expo-owner',
        },
      ],
    },
    {
      fileName: 'app.config.ts',
      replacements: [
        {
          searchValue: "slug: 'reactnativetemplate'",
          replaceValue: `slug: '${projectName.toLowerCase()}'`,
        },
      ],
    },
  ]);
};
=======
const updateProjectConfig = async (projectName) => {
  const configPath = path.join(process.cwd(), `${projectName}/env.ts`);
  const contents = fs.readFileSync(configPath, {
    encoding: 'utf-8',
  });
  const replaced = contents
    .replace(/ObytesApp/gi, projectName)
    .replace(/com.obytes/gi, `com.${projectName.toLowerCase()}`)
    .replace(/obytes/gi, 'expo-owner');
>>>>>>> 004452d

const updateGitHubWorkflows = (projectName) => {
  // Update useful workflows
  projectFilesManager.replaceFilesContent([
    {
      fileName: '.github/workflows/new-template-version.yml',
      replacements: [
        {
          searchValue: 'new version of the template',
          replaceValue: 'new version of the app',
        },
        {
          searchValue: 'New Template Version',
          replaceValue: `New ${projectName} Version`,
        },
        {
          searchValue: 'Run Template release',
          replaceValue: 'Run App release',
        },
        {
          searchValue:
            /^[ \t]*environment:[ \t]*\r?\n[ \t]*name:[ \t]*template[ \t]*\r?\n[ \t]*url:[ \t]*\S[^\r\n]*\r?\n/m,
          replaceValue: '',
        },
      ],
    },
  ]);

  projectFilesManager.renameFiles([
    {
      oldFileName: '.github/workflows/new-template-version.yml',
      newFileName: '.github/workflows/new-app-version.yml',
    },
  ]);

  // Update Pull Request Template
  projectFilesManager.replaceFilesContent([
    {
      fileName: '.github/PULL_REQUEST_TEMPLATE.md',
      replacements: [
        {
          searchValue: /^[\s\S]*?(?=#### Jira board reference:)/,
          replaceValue: '',
        },
      ],
    },
  ]);

  // Remove upstream sync workflow, intended to be used only in the template repository
  projectFilesManager.removeFiles(['.github/workflows/sync-with-upstream.yml']);

  // Enable sync with template workflow
  projectFilesManager.renameFiles([
    {
      oldFileName: '.github/project-workflows/sync-with-template.yml',
      newFileName: '.github/workflows/sync-with-template.yml',
    },
  ]);
};

const updateAgentDocs = (projectName) => {
  projectFilesManager.replaceFilesContent([
    {
      fileName: 'AGENTS.md',
      replacements: [
        {
          searchValue:
            'This is a React Native + Expo template maintained by Rootstrap. It provides a production-ready starting point for mobile apps targeting iOS, Android, and Web. It is used as the base for client projects and internal tooling at Rootstrap.',
          replaceValue: `${projectName} is a React Native + Expo mobile application. Update this description with what the project does and who it's for.`,
        },
      ],
    },
    {
      fileName: 'agent_docs/architecture.md',
      replacements: [
        {
          searchValue:
            'This template ships four top-level concerns out of the box:\n\n- **Onboarding** — a one-time screen shown on first launch, gated by the `isFirstTime` flag persisted in MMKV.\n- **Authentication** — sign-in, sign-up, forgot-password, and update-password flows backed by Devise Token Auth.\n- **Feed** — a paginated post list with detail view and a create-post screen.\n- **Settings** — theme toggle, language selection, and account deletion.',
          replaceValue: `- **Onboarding** — a one-time screen shown on first launch, gated by the \`isFirstTime\` flag persisted in MMKV.\n- **Authentication** — sign-in, sign-up, forgot-password, and update-password flows backed by Devise Token Auth.\n- _(Update with the features specific to ${projectName})_`,
        },
      ],
    },
    {
      fileName: 'agent_docs/commands.md',
      replacements: [
        {
          searchValue: 'APP_ID=com.obytes.development',
          replaceValue: `APP_ID=com.${projectName.toLowerCase()}.development`,
        },
      ],
    },
  ]);
};

const updateProjectReadme = (projectName) => {
  projectFilesManager.renameFiles([
    {
      oldFileName: 'README-project.md',
      newFileName: 'README.md',
    },
  ]);

  projectFilesManager.replaceFilesContent([
    {
      fileName: 'README.md',
      replacements: [
        {
          searchValue: 'Mobile App',
          replaceValue: projectName,
        },
      ],
    },
  ]);
};

const setupProject = async (projectName) => {
  consola.start(`Clean up and setup your project 🧹`);

  projectFilesManager = ProjectFilesManager.withProjectName(projectName);

  try {
    removeUnrelatedFiles();
    updatePackageJson(projectName);
    updateProjectConfig(projectName);
    updateGitHubWorkflows(projectName);
    updateProjectReadme(projectName);
    updateAgentDocs(projectName);
    // Runs last so the initial commit contains the fully set up project
    await initializeProjectRepository(projectName);
    consola.success(`Clean up and setup your project 🧹`);
  } catch (error) {
    consola.error(`Failed to clean up project folder`, error);
    process.exit(1);
  }
};

module.exports = {
  setupProject,
  installDependencies,
  installPushgate,
};
