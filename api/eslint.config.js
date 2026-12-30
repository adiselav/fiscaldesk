export default [
  {
    files: ["**/*.js"],
    languageOptions: { sourceType: "module" },
    rules: {
      "no-undef": "error",
      "no-unused-vars": "error",
      "no-unreachable": "error",
      "no-dupe-keys": "error"
    }
  }
]
