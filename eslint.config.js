const js = require("@eslint/js");
const promisePlugin = require("eslint-plugin-promise");
const prettierConfig = require("eslint-config-prettier");

module.exports = [
  // Ignore patterns
  {
    ignores: [
      "node_modules/**",
      "dist/**",
      "build/**",
      "coverage/**",
      "*.min.js",
      ".next/**",
      ".nuxt/**"
    ]
  },

  js.configs.recommended,
  promisePlugin.configs["flat/recommended"],

  {
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "commonjs",
      globals: {
        console: "readonly",
        process: "readonly",
        Buffer: "readonly",
        __dirname: "readonly",
        __filename: "readonly",
        exports: "writable",
        module: "writable",
        require: "readonly",
        global: "readonly",
        setImmediate: "readonly",
        clearImmediate: "readonly",
        setTimeout: "readonly",
        clearTimeout: "readonly",
        setInterval: "readonly",
        clearInterval: "readonly",
        describe: "readonly",
        it: "readonly",
        test: "readonly",
        expect: "readonly",
        beforeEach: "readonly",
        afterEach: "readonly",
        beforeAll: "readonly",
        afterAll: "readonly",
        jest: "readonly"
      }
    },
    rules: {
      // ⭐ Naming conventions
      camelcase: "off", // Turn off default camelcase

      // Code complexity
      complexity: ["warn", 5],
      "max-depth": ["warn", 2],

      // Console
      "no-console": ["error", { allow: ["warn", "error", "info"] }],

      // Variables
      "no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_"
        }
      ],
      "prefer-const": "error",
      "no-var": "error",

      // Prevent reassignment
      "no-param-reassign": [
        "error",
        {
          props: true,
          ignorePropertyModificationsFor: [
            "acc",
            "accumulator",
            "req",
            "request",
            "res",
            "response",
            "state",
            "draft"
          ]
        }
      ],
      "no-shadow": "error",
      "no-shadow-restricted-names": "error",
      "no-undef-init": "error",

      // Objects & functions
      "object-shorthand": "warn",
      "prefer-template": "warn",
      "prefer-arrow-callback": "warn",
      "no-loop-func": "error",

      // Async/Promise
      "no-await-in-loop": "warn",
      "require-atomic-updates": "off",
      "no-return-await": "error",

      // Best practices
      eqeqeq: ["error", "always", { null: "ignore" }],
      "no-eval": "error",
      "no-implied-eval": "error",
      radix: "error",
      "no-extend-native": "error",
      "no-extra-bind": "error",
      "no-implicit-coercion": "warn",
      "no-implicit-globals": "error",
      "no-multi-assign": "error",
      "no-sequences": "error",
      "no-throw-literal": "error",
      "no-useless-call": "error",
      "no-useless-concat": "warn",
      "no-with": "error",
      "prefer-promise-reject-errors": "error",
      yoda: ["error", "never"]
    }
  },

  // Test files override
  {
    files: ["**/*.test.js", "**/*.spec.js", "**/__tests__/**/*.js", "tmp"],
    rules: {
      "no-console": "off",
      "max-depth": "off",
      complexity: "off",
      "no-param-reassign": "off"
    }
  },

  prettierConfig
];
