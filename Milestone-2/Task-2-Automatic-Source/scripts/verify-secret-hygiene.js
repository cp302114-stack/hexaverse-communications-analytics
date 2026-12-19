'use strict';

/**
 * Secret hygiene check for Task 2. Scans source, configuration, tests, docs,
 * data and JSON evidence for credential-shaped values, verifies .env handling,
 * and verifies .env.example contains placeholders only. Never reads or prints
 * the contents of a local .env file.
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const EXCLUDED_DIRS = new Set([
  'node_modules',
  '.git',
  '.local-postgres',
  'coverage',
  '.qoder-office-docx-locks',
]);
const SCANNED_EXTENSIONS = new Set([
  '.js',
  '.json',
  '.md',
  '.txt',
  '.html',
  '.css',
  '.sql',
  '.example',
  '.yml',
  '.yaml',
]);
const SCANNED_NAMES = new Set(['.gitignore', '.env.example']);
const SKIPPED_FILES = new Set(['package-lock.json']);

const PATTERNS = [
  { id: 'google-api-key', regex: /AIza[0-9A-Za-z_-]{20,}/ },
  { id: 'google-oauth-token', regex: /ya29\.[0-9A-Za-z_-]{10,}/ },
  { id: 'private-key-block', regex: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { id: 'github-token', regex: /gh[pousr]_[A-Za-z0-9]{20,}/ },
  { id: 'aws-access-key', regex: /AKIA[0-9A-Z]{16}/ },
  {
    id: 'connection-string-with-password',
    regex: /\bpostgres(?:ql)?:\/\/[^:\s/@]+:(?!YOUR_PASSWORD\b|\[redacted\]|<redacted>)[^@\s${}]+@/i,
  },
  {
    id: 'assigned-secret-literal',
    regex:
      /\b(?:GA4_CLIENT_SECRET|GA4_REFRESH_TOKEN|GA4_CLIENT_ID|GA4_PROPERTY_ID|DATABASE_URL|DB_PASSWORD|PGPASSWORD|LOCAL_PG_PASSWORD)\s*[:=]\s*(?![$'"\s])[A-Za-z0-9+/=_-]{16,}(?![A-Za-z0-9+/=_.-])/,
  },
];

function isCandidateFile(fileName) {
  if (SKIPPED_FILES.has(fileName)) return false;
  if (fileName === '.env' || (fileName.startsWith('.env.') && fileName !== '.env.example')) return false;
  return SCANNED_NAMES.has(fileName) || SCANNED_EXTENSIONS.has(path.extname(fileName));
}

function walk(dir, collected = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!EXCLUDED_DIRS.has(entry.name)) walk(path.join(dir, entry.name), collected);
    } else if (entry.isFile() && isCandidateFile(entry.name)) {
      collected.push(path.join(dir, entry.name));
    }
  }
  return collected;
}

function scanText(text, filePath = '<memory>') {
  const matches = [];
  const lines = String(text).split(/\r?\n/);
  lines.forEach((line, index) => {
    for (const pattern of PATTERNS) {
      if (pattern.regex.test(line)) {
        matches.push({ file: filePath, pattern: pattern.id, line: index + 1 });
      }
    }
  });
  return matches;
}

function checkEnvExample(root) {
  const file = path.join(root, '.env.example');
  const failures = [];
  if (!fs.existsSync(file)) return ['missing .env.example'];
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);

  for (const key of ['GA4_PROPERTY_ID', 'GA4_CLIENT_ID', 'GA4_CLIENT_SECRET', 'GA4_REFRESH_TOKEN']) {
    const line = lines.find((item) => item.startsWith(`${key}=`));
    if (!line) {
      failures.push(`.env.example is missing ${key}`);
    } else if (line.slice(key.length + 1).trim() !== '') {
      failures.push(`.env.example has a non-empty ${key}`);
    }
  }

  const databaseLine = lines.find((item) => item.startsWith('DATABASE_URL='));
  if (!databaseLine) {
    failures.push('.env.example is missing DATABASE_URL');
  } else if (!/^DATABASE_URL=postgresql:\/\/YOUR_USER:YOUR_PASSWORD@YOUR_HOST/.test(databaseLine.trim())) {
    failures.push('.env.example DATABASE_URL is not a placeholder');
  }

  return failures;
}

function runChecks({ root = ROOT } = {}) {
  const results = [];
  const failures = [];
  const files = walk(root);
  const matches = [];

  for (const file of files) {
    const relative = path.relative(root, file).split(path.sep).join('/');
    const text = fs.readFileSync(file, 'utf8');
    matches.push(...scanText(text, relative));
  }

  if (matches.length === 0) {
    results.push({ ok: true, label: `No hardcoded credential patterns in ${files.length} scanned text files` });
  } else {
    const summary = matches.map((m) => `${m.file}:${m.line} (${m.pattern})`).join(', ');
    failures.push(`Credential-shaped values found: ${summary}`);
  }

  const gitignorePath = path.join(root, '.gitignore');
  const gitignore = fs.existsSync(gitignorePath) ? fs.readFileSync(gitignorePath, 'utf8') : '';
  const ignoresEnv = gitignore.split(/\r?\n/).some((line) => line.trim() === '.env');
  results.push({
    ok: ignoresEnv,
    label: ignoresEnv ? '.env is excluded by .gitignore' : '.env is NOT excluded by .gitignore',
  });
  if (!ignoresEnv) failures.push('.gitignore does not exclude .env');

  let trackedEnv = null;
  try {
    const tracked = execFileSync('git', ['ls-files'], { cwd: root, encoding: 'utf8' })
      .split(/\r?\n/)
      .filter(Boolean);
    trackedEnv = tracked.filter((file) => path.basename(file) === '.env');
  } catch {
    results.push({ ok: false, label: 'git command unavailable; could not verify tracked .env files' });
    failures.push('Could not verify git tracking of .env files');
  }
  if (trackedEnv !== null) {
    const ok = trackedEnv.length === 0;
    results.push({
      ok,
      label: ok ? 'No .env file is tracked in git' : `Tracked .env files: ${trackedEnv.join(', ')}`,
    });
    if (!ok) failures.push(`Tracked .env files: ${trackedEnv.join(', ')}`);
  }

  const exampleFailures = checkEnvExample(root);
  const exampleOk = exampleFailures.length === 0;
  results.push({
    ok: exampleOk,
    label: exampleOk
      ? '.env.example contains placeholder/blank secret values only'
      : `.env.example problem: ${exampleFailures.join('; ')}`,
  });
  failures.push(...exampleFailures);

  const localEnvExists = fs.existsSync(path.join(root, '.env'));
  results.push({
    ok: true,
    label: localEnvExists
      ? 'Local .env present; excluded from scan and content never read or printed'
      : 'No local .env present; environment variables are still supported',
  });

  return { ok: failures.length === 0, results, failures, scannedFiles: files.length, matches };
}

function main() {
  const report = runChecks();
  console.log('CWS ASIP — Milestone 2, Task 2: Secret hygiene check');
  console.log(`Folder: ${ROOT}`);
  console.log('');

  for (const result of report.results) {
    console.log(`[${result.ok ? 'PASS' : 'FAIL'}] ${result.label}`);
  }

  console.log('');
  if (report.ok) {
    console.log(`RESULT: PASS — 0 credential leaks in ${report.scannedFiles} scanned text files.`);
    console.log('PNG screenshots are UI captures; the API response log was included in the scan.');
  } else {
    console.log(`RESULT: FAIL — ${report.failures.length} issue(s) found:`);
    for (const failure of report.failures) console.log(` - ${failure}`);
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main();
}

module.exports = { PATTERNS, scanText, runChecks, checkEnvExample, isCandidateFile };
