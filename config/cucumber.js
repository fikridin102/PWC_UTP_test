module.exports = {
  default: {
    parallel: 1,     // we override with --parallel from script
    require: [
      'ts-node/register',
      'src/hooks/hooks.ts',
      'src/test/steps/*.ts',
    ],
    format: [
      'json:test-results/cucumber_report.json', // match reporter's folder
      'progress'
    ],
    paths: ['src/test/features/**/*.feature'],
    publishQuiet: true,
    worldParameters: {},
    requireModule: ['ts-node/register/transpile-only']
  }
};
