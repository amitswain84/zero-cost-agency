const fs = require("fs");
const { execSync } = require("child_process");

function run(cmd) {
  console.log(`\nRunning: ${cmd}`);
  execSync(cmd, { stdio: "inherit" });
}

console.log("=== ZERO-COST-AGENCY VERIFICATION GATE ===");
let ranAny = false;

if (fs.existsSync("package.json")) {
  const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
  const scripts = pkg.scripts || {};
  const pipeline = ["typecheck", "lint", "test", "build"];
  for (const step of pipeline) {
    if (scripts[step]) {
      ranAny = true;
      run(`npm run ${step}`);
    }
  }
}

if (fs.existsSync("pyproject.toml") || fs.existsSync("requirements.txt")) {
  ranAny = true;
  try { run("pytest"); } catch (e) { process.exit(1); }
}

if (!ranAny) {
  console.log("No package.json or Python test suite detected yet. Gate passed (scaffold stage).");
} else {
  console.log("\nALL VERIFICATION GATES PASSED (Exit 0).");
}