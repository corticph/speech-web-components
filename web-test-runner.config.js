import { resolve } from "node:path";
import { esbuildPlugin } from "@web/dev-server-esbuild";

const filteredLogs = ["Running in dev mode", "Lit is in dev mode"];

export default /** @type {import("@web/test-runner").TestRunnerConfig} */ ({
  files: "test/**/*.ts",

  // The sendKeys tests in dictation-text-controller hang when test files run in
  // parallel tabs under @web/test-runner 1.x (puppeteer 25). One tab at a time
  // keeps keyboard focus on the running test and costs about a second.
  concurrency: 1,

  nodeResolve: {
    exportConditions: ["browser", "development"],
  },

  plugins: [
    {
      name: "core-source-alias",
      resolveImport({ source }) {
        if (source.startsWith("@core/")) {
          return source.replace("@core/", "/core/src/").replace(/\.js$/, ".ts");
        }
      },
    },
    esbuildPlugin({
      ts: true,
      tsconfig: resolve(process.cwd(), "tsconfig.test.json"),
    }),
  ],

  filterBrowserLogs(log) {
    for (const arg of log.args) {
      if (typeof arg === "string" && filteredLogs.some((l) => arg.includes(l))) {
        return false;
      }
    }
    return true;
  },
});
