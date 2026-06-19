/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  rootDir: '.',
  moduleNameMapper: {
    '^@app/shared(|/.*)$': '<rootDir>/libs/shared/src$1',
  },
  testRegex: '.*\\.spec\\.ts$',
};
