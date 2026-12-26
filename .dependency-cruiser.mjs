// The layers of ADR 0017, enforced on every import. Each `comment` is what an agent reads when it breaks the rule.

const FEATURE = "^src/features/([^/]+)/";
const DATA = "^src/features/[^/]+/data/";
const TYPE_ONLY = { dependencyTypesNot: ["type-only"] };

/** @type {import('dependency-cruiser').IConfiguration} */
export default {
  forbidden: [
    {
      name: "component-calls-api",
      comment:
        "A screen or a component never calls the API: add a hook in the feature's data/ folder. Types are allowed.",
      severity: "error",
      from: { path: FEATURE, pathNot: DATA },
      to: { path: "^src/api/", ...TYPE_ONLY },
    },
    {
      name: "data-knows-the-screen",
      comment: "data/ fetches and changes data: it knows nothing of what shows it.",
      severity: "error",
      from: { path: DATA },
      to: { path: ["^src/ui/", "^src/features/[^/]+/(?!data/)"] },
    },
    {
      name: "feature-to-feature",
      comment:
        "Features do not know each other: move what they share to ui/, lib/ or api/, or compose them in the route.",
      severity: "error",
      from: { path: FEATURE },
      to: { path: "^src/features/", pathNot: "^src/features/$1/" },
    },
    {
      name: "route-does-the-work",
      comment: "A route file binds a URL to a screen: it only imports screens and components, never api/ nor data/.",
      severity: "error",
      from: { path: "^src/routes/" },
      to: { path: ["^src/api/", DATA] },
    },
    {
      name: "ui-stays-generic",
      comment: "ui/ holds components any screen can use: what they show comes from their props.",
      severity: "error",
      from: { path: "^src/ui/" },
      to: { path: "^src/", pathNot: "^src/(ui|i18n|lib)/" },
    },
    {
      name: "infrastructure-stays-below",
      comment: "api/ and i18n/ serve the layers above and never import them.",
      severity: "error",
      from: { path: "^src/(api|i18n)/" },
      to: { path: "^src/", pathNot: "^src/($1|lib)/" },
    },
    {
      name: "lib-stays-pure",
      comment: "lib/ holds plain functions: no other layer, no React.",
      severity: "error",
      from: { path: "^src/lib/" },
      to: { path: ["^src/", "node_modules/(@types/)?react"], pathNot: "^src/lib/" },
    },
    {
      name: "nothing-imports-the-entry",
      comment: "main.tsx, router.ts and routes/ assemble the app: nothing below imports them.",
      severity: "error",
      from: { path: "^src/(features|ui|api|i18n|lib)/" },
      to: { path: "^src/(routes/|[^/]+$)" },
    },
    {
      name: "no-tests-in-the-app",
      comment: "The app never imports its tests.",
      severity: "error",
      from: { path: "^src/" },
      to: { path: "^tests/" },
    },
    {
      name: "dead-code",
      comment: "Nothing in the app reaches this file, so no coverage report shows it: use it or delete it.",
      severity: "error",
      from: { path: "^src/main\\.tsx$" },
      // TODO(0009): drop `^src/api/`, which the login is the first to use.
      to: { path: "^src/", pathNot: ["\\.d\\.ts$", "^src/api/"], reachable: false },
    },
    {
      name: "no-cycle",
      comment: "Two modules that import each other are one module, or hide a third one.",
      severity: "error",
      from: {},
      to: { circular: true },
    },
    {
      name: "no-unresolved",
      comment: "This import leads nowhere.",
      severity: "error",
      from: {},
      to: { couldNotResolve: true },
    },
  ],
  options: {
    tsPreCompilationDeps: true,
    tsConfig: { fileName: "tsconfig.app.json" },
    doNotFollow: { path: "node_modules" },
  },
};
