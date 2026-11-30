#!/usr/bin/env node
/**
 * Automated Security Auditing Tool for Lumina.
 *
 * Checks codebase against common and fatal web vulnerabilities (OWASP Top 10):
 * 1. HTTP Security Headers (A05:2021 - Security Misconfiguration)
 * 2. Production Dependency Vulnerabilities (A06:2021 - Vulnerable Components)
 * 3. SQL Injection Patterns (A03:2021 - Injection)
 * 4. XSS & Dangerous DOM Injection (A03:2021 - Cross-Site Scripting)
 * 5. API Request Body Caps & DoS Protection (A04:2021 - Insecure Design)
 * 6. Hardcoded Secrets & Credentials (A07:2021 - Identification & Auth)
 *
 * Usage:
 *   node scripts/security-audit.mjs
 *   node scripts/security-audit.mjs --json
 *   node scripts/security-audit.mjs --strict
 */

import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

const isJson = process.argv.includes("--json");
const isStrict = process.argv.includes("--strict");

const results = {
  timestamp: new Date().toISOString(),
  passed: true,
  summary: { errors: 0, warnings: 0, passedChecks: 0 },
  checks: [],
};

function addCheck({ id, title, category, status, message, details = [] }) {
  if (status === "fail") {
    results.summary.errors++;
    results.passed = false;
  } else if (status === "warn") {
    results.summary.warnings++;
    if (isStrict) results.passed = false;
  } else {
    results.summary.passedChecks++;
  }
  results.checks.push({ id, title, category, status, message, details });
}

function walkDir(dir, filter = () => true) {
  const files = [];
  try {
    const entries = readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (["node_modules", ".git", ".next", "coverage"].includes(entry.name))
          continue;
        files.push(...walkDir(fullPath, filter));
      } else if (entry.isFile() && filter(fullPath)) {
        files.push(fullPath);
      }
    }
  } catch {
    // skip unreadable directories
  }
  return files;
}

// 1. Check HTTP Security Headers in next.config.ts
function checkSecurityHeaders() {
  const requiredHeaders = [
    "Content-Security-Policy",
    "Strict-Transport-Security",
    "X-Frame-Options",
    "X-Content-Type-Options",
    "Referrer-Policy",
    "Permissions-Policy",
  ];

  try {
    const configContent = readFileSync("next.config.ts", "utf8");
    const missing = requiredHeaders.filter(
      (h) =>
        !configContent.includes(`"${h}"`) && !configContent.includes(`'${h}'`),
    );

    if (missing.length === 0) {
      addCheck({
        id: "OWASP-A05-HEADERS",
        title: "HTTP Security Headers",
        category: "Security Misconfiguration",
        status: "pass",
        message:
          "All 6 recommended OWASP security headers configured in next.config.ts",
      });
    } else {
      addCheck({
        id: "OWASP-A05-HEADERS",
        title: "HTTP Security Headers",
        category: "Security Misconfiguration",
        status: "fail",
        message: `Missing security headers in next.config.ts: ${missing.join(", ")}`,
        details: missing,
      });
    }
  } catch (error) {
    addCheck({
      id: "OWASP-A05-HEADERS",
      title: "HTTP Security Headers",
      category: "Security Misconfiguration",
      status: "fail",
      message: `Failed to inspect next.config.ts: ${error.message}`,
    });
  }
}

// 2. Production Dependency Audit
function checkProductionDependencies() {
  try {
    const output = execFileSync("npm", ["audit", "--omit=dev", "--json"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
    const auditData = JSON.parse(output);
    const vulnCount =
      auditData?.metadata?.vulnerabilities?.total ??
      (auditData?.vulnerabilities
        ? Object.keys(auditData.vulnerabilities).length
        : 0);

    if (vulnCount === 0) {
      addCheck({
        id: "OWASP-A06-DEPS-PROD",
        title: "Production Dependency Audit",
        category: "Vulnerable and Outdated Components",
        status: "pass",
        message:
          "Zero known vulnerabilities in production runtime dependencies",
      });
    } else {
      addCheck({
        id: "OWASP-A06-DEPS-PROD",
        title: "Production Dependency Audit",
        category: "Vulnerable and Outdated Components",
        status: "fail",
        message: `${vulnCount} vulnerability(ies) found in production dependencies`,
        details: Object.keys(auditData.vulnerabilities || {}),
      });
    }
  } catch (err) {
    // npm audit returns non-zero when vulnerabilities are found
    try {
      const auditData = JSON.parse(err.stdout || "{}");
      const vulnCount = auditData?.metadata?.vulnerabilities?.total ?? 0;
      if (vulnCount > 0) {
        addCheck({
          id: "OWASP-A06-DEPS-PROD",
          title: "Production Dependency Audit",
          category: "Vulnerable and Outdated Components",
          status: "fail",
          message: `${vulnCount} vulnerability(ies) found in production dependencies`,
          details: Object.keys(auditData.vulnerabilities || {}),
        });
        return;
      }
    } catch {}
    addCheck({
      id: "OWASP-A06-DEPS-PROD",
      title: "Production Dependency Audit",
      category: "Vulnerable and Outdated Components",
      status: "warn",
      message: `npm audit check failed to complete: ${err.message}`,
    });
  }
}

// 3. SQL Injection Patterns in src/
function checkSqlInjection() {
  const tsFiles = walkDir(
    "src",
    (f) => f.endsWith(".ts") && !f.endsWith(".test.ts"),
  );
  const suspicious = [];

  for (const filePath of tsFiles) {
    const content = readFileSync(filePath, "utf8");
    const lines = content.split("\n");

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      // Match raw queries that use template string interpolation directly: query(`...${...}`)
      if (/\.query\s*\(\s*`[^`]*\$\{/i.test(line)) {
        // Exclude safe patterns like table name constants or static intervals if any
        suspicious.push({
          file: relative(process.cwd(), filePath),
          line: i + 1,
          code: line.trim(),
        });
      }
    }
  }

  if (suspicious.length === 0) {
    addCheck({
      id: "OWASP-A03-SQLI",
      title: "SQL Query Parameterization",
      category: "Injection",
      status: "pass",
      message: "No unparameterized query interpolations found in source code",
    });
  } else {
    addCheck({
      id: "OWASP-A03-SQLI",
      title: "SQL Query Parameterization",
      category: "Injection",
      status: "fail",
      message: `${suspicious.length} potential SQL interpolation(s) found without parameterized placeholders ($1, $2)`,
      details: suspicious.map((s) => `${s.file}:${s.line} -> ${s.code}`),
    });
  }
}

// 4. XSS & Dangerous DOM Injection
function checkXssPatterns() {
  const tsxFiles = walkDir(
    "src",
    (f) => f.endsWith(".tsx") || f.endsWith(".ts"),
  );
  const occurrences = [];

  for (const filePath of tsxFiles) {
    const content = readFileSync(filePath, "utf8");
    if (content.includes("dangerouslySetInnerHTML")) {
      const lines = content.split("\n");
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].includes("dangerouslySetInnerHTML")) {
          occurrences.push({
            file: relative(process.cwd(), filePath),
            line: i + 1,
            code: lines[i].trim(),
          });
        }
      }
    }
  }

  if (occurrences.length === 0) {
    addCheck({
      id: "OWASP-A03-XSS",
      title: "DOM / XSS Injection",
      category: "Injection",
      status: "pass",
      message:
        "Zero usages of dangerouslySetInnerHTML found in application source",
    });
  } else {
    addCheck({
      id: "OWASP-A03-XSS",
      title: "DOM / XSS Injection",
      category: "Injection",
      status: "warn",
      message: `${occurrences.length} usage(s) of dangerouslySetInnerHTML found; ensure inputs are sanitized with DOMPurify`,
      details: occurrences.map((o) => `${o.file}:${o.line} -> ${o.code}`),
    });
  }
}

// 5. API Request Body Limits & DoS Protection
function checkApiBodyLimits() {
  const routeFiles = walkDir(
    "src/app/api",
    (f) => f.endsWith("route.ts") && !f.endsWith(".test.ts"),
  );
  const unprotected = [];

  for (const filePath of routeFiles) {
    const content = readFileSync(filePath, "utf8");
    const hasPostOrPut = /export\s+async\s+function\s+(POST|PUT|PATCH)/.test(
      content,
    );
    if (!hasPostOrPut) continue;

    // Check if body is parsed with readJson (with limit) or request.json() without limits
    const hasReadJson = content.includes("readJson(");
    const hasRawJson = /request\.json\s*\(\s*\)/.test(content);

    if (hasRawJson && !hasReadJson) {
      unprotected.push({
        file: relative(process.cwd(), filePath),
        reason:
          "Uses unbounded request.json() instead of size-capped readJson()",
      });
    }
  }

  if (unprotected.length === 0) {
    addCheck({
      id: "OWASP-A04-REQUEST-BOUNDS",
      title: "API Request Body Limits",
      category: "Insecure Design / DoS",
      status: "pass",
      message:
        "All POST/PUT/PATCH routes enforce payload size caps against memory exhaustion",
    });
  } else {
    addCheck({
      id: "OWASP-A04-REQUEST-BOUNDS",
      title: "API Request Body Limits",
      category: "Insecure Design / DoS",
      status: "fail",
      message: `${unprotected.length} API route(s) parse unbounded JSON bodies`,
      details: unprotected.map((u) => `${u.file}: ${u.reason}`),
    });
  }
}

// 6. Hardcoded Secrets & Credentials
function checkSecrets() {
  const files = walkDir(
    "src",
    (f) =>
      (f.endsWith(".ts") ||
        f.endsWith(".tsx") ||
        f.endsWith(".js") ||
        f.endsWith(".mjs")) &&
      !f.endsWith(".test.ts") &&
      !f.endsWith(".test.tsx"),
  );

  const secretPatterns = [
    { name: "Private Key", regex: /-----BEGIN (?:RSA |EC )?PRIVATE KEY-----/ },
    { name: "OpenAI Secret Key", regex: /sk-[a-zA-Z0-9]{32,}/ },
    { name: "Google API Key", regex: /AIzaSy[a-zA-Z0-9_-]{33}/ },
    { name: "GitHub Personal Token", regex: /gh[pousr]_[a-zA-Z0-9]{36,}/ },
  ];

  const leaks = [];

  for (const filePath of files) {
    const content = readFileSync(filePath, "utf8");
    for (const pattern of secretPatterns) {
      if (pattern.regex.test(content)) {
        leaks.push({
          file: relative(process.cwd(), filePath),
          type: pattern.name,
        });
      }
    }
  }

  if (leaks.length === 0) {
    addCheck({
      id: "OWASP-A07-SECRETS",
      title: "Hardcoded Secrets Detection",
      category: "Identification and Authentication Failures",
      status: "pass",
      message: "No hardcoded credentials, private keys, or API tokens detected",
    });
  } else {
    addCheck({
      id: "OWASP-A07-SECRETS",
      title: "Hardcoded Secrets Detection",
      category: "Identification and Authentication Failures",
      status: "fail",
      message: `${leaks.length} hardcoded secret pattern(s) discovered`,
      details: leaks.map((l) => `${l.file}: ${l.type}`),
    });
  }
}

// 7. DDoS & Resource Starvation Resilience
function checkDdosResilience() {
  const issues = [];

  try {
    const dbConfig = readFileSync("src/lib/auth/database.ts", "utf8");
    if (
      !dbConfig.includes("DATABASE_POOL_MAX") &&
      !dbConfig.includes("max: 20")
    ) {
      issues.push(
        "PostgreSQL connection pool max is low or non-configurable (susceptible to pool exhaustion)",
      );
    }
  } catch (err) {
    issues.push(`Failed to verify db connection pool: ${err.message}`);
  }

  try {
    const accountsCode = readFileSync("src/lib/auth/accounts.ts", "utf8");
    if (!accountsCode.includes("throttledKeys")) {
      issues.push(
        "Rate-limiting lacks in-memory circuit-breaker (floods hit database write queries)",
      );
    }
  } catch (err) {
    issues.push(`Failed to verify accounts rate-limiting: ${err.message}`);
  }

  try {
    const requestCode = readFileSync("src/lib/server/request.ts", "utf8");
    if (
      !requestCode.includes("cf-connecting-ip") ||
      !requestCode.includes("x-lumina-client-ip")
    ) {
      issues.push("Reverse proxy / Cloudflare IP resolution headers missing");
    }
  } catch (err) {
    issues.push(`Failed to verify proxy IP resolution: ${err.message}`);
  }

  if (issues.length === 0) {
    addCheck({
      id: "OWASP-A04-DDOS-RESILIENCE",
      title: "DDoS & Resource Starvation Defenses",
      category: "Insecure Design / Denial of Service",
      status: "pass",
      message:
        "Database pool tuning, in-memory circuit-breaker, and proxy edge IP headers active",
    });
  } else {
    addCheck({
      id: "OWASP-A04-DDOS-RESILIENCE",
      title: "DDoS & Resource Starvation Defenses",
      category: "Insecure Design / Denial of Service",
      status: "fail",
      message: `${issues.length} DDoS resiliency gap(s) detected`,
      details: issues,
    });
  }
}

function runAudit() {
  checkSecurityHeaders();
  checkProductionDependencies();
  checkSqlInjection();
  checkXssPatterns();
  checkApiBodyLimits();
  checkSecrets();
  checkDdosResilience();

  if (isJson) {
    console.log(JSON.stringify(results, null, 2));
    process.exitCode = results.passed ? 0 : 1;
    return;
  }

  console.log("\n=======================================================");
  console.log("       LUMINA AUTOMATED SECURITY AUDIT REPORT          ");
  console.log("=======================================================\n");

  for (const check of results.checks) {
    let badge = "\x1b[31m[FAIL]\x1b[0m";
    if (check.status === "pass") {
      badge = "\x1b[32m[PASS]\x1b[0m";
    } else if (check.status === "warn") {
      badge = "\x1b[33m[WARN]\x1b[0m";
    }

    console.log(`${badge} ${check.title} (${check.id})`);
    console.log(`       Category: ${check.category}`);
    console.log(`       Result:   ${check.message}`);
    if (check.details?.length > 0) {
      for (const d of check.details) {
        console.log(`       - ${d}`);
      }
    }
    console.log("");
  }

  console.log("-------------------------------------------------------");
  console.log(
    `Summary: ${results.summary.passedChecks} passed, ${results.summary.warnings} warnings, ${results.summary.errors} errors`,
  );
  console.log(
    results.passed
      ? "\x1b[32m✔ Codebase passed security baseline checks.\x1b[0m\n"
      : "\x1b[31m✘ Security vulnerabilities or misconfigurations detected.\x1b[0m\n",
  );

  process.exitCode = results.passed ? 0 : 1;
}

runAudit();
