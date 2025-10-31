module.exports = {
  env: {
    node: true,
    es2021: true,
    jest: true
  },
  extends: [
    'airbnb-base',
    'prettier'
  ],
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module'
  },
  rules: {
    // Allow console for server logging
    'no-console': 'off',
    
    // Allow Express middleware patterns
    'consistent-return': 'off',
    
    // Ignore unused vars with underscore prefix
    'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    
    // Allow longer lines (for JSDoc)
    'max-len': ['error', { 
      code: 120,
      ignoreComments: true,
      ignoreStrings: true,
      ignoreTemplateLiterals: true,
      ignoreUrls: true
    }],
    
    // Prefer no trailing commas
    'comma-dangle': ['error', 'never'],
    
    // Allow _id from Sequelize/MongoDB
    'no-underscore-dangle': 'off',
    
    // Allow anonymous functions
    'func-names': 'off',
    
    // Allow require() in addition to import
    'global-require': 'off',
    
    // Allow functions to be used before definition (for routes)
    'no-use-before-define': ['error', { functions: false }],
    
    // Allow param reassignment (needed for Express middleware)
    'no-param-reassign': ['error', { props: false }],
    
    // Allow await in loops (for sequential operations)
    'no-await-in-loop': 'warn',
    
    // Allow class methods without this (for Sequelize models)
    'class-methods-use-this': 'off',
    
    // Allow continue statements
    'no-continue': 'off',
    
    // Allow restricted syntax
    'no-restricted-syntax': 'off',
    
    // Allow else after return
    'no-else-return': 'off',
    
    // Require return statements for arrow functions
    'arrow-body-style': 'off',
    
    // Allow implicit arrow function returns
    'implicit-arrow-linebreak': 'off'
  }
};
