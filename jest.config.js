module.exports = {
  testMatch: ['**/__tests__/**/*.test.ts?(x)', '**/*.test.ts?(x)'],
  transform: {
    '^.+\\.[tj]sx?$': 'babel-jest',
  },
  transformIgnorePatterns: ['node_modules'],
  moduleNameMapper: {
    '\\.css$': '<rootDir>/__mocks__/style-mock.js',
    '^expo-print$': '<rootDir>/__mocks__/expo-print.js',
    '^expo-sharing$': '<rootDir>/__mocks__/expo-sharing.js',
  },
};
