import fs from 'fs';
import type { PlaywrightFailure } from './types.js';

interface RawAttachment {
  name: string;
  path?: string;
  contentType?: string;
}

interface RawResult {
  status: string;
  error?: { message?: string; stack?: string };
  duration?: number;
  startTime?: string;
  attachments?: RawAttachment[];
}

interface RawTest {
  status: string;
  results?: RawResult[];
}

interface RawSpec {
  title: string;
  file?: string;
  tests?: RawTest[];
  specs?: RawSpec[];
}

interface RawSuite {
  title: string;
  specs?: RawSpec[];
  suites?: RawSuite[];
}

interface PlaywrightJsonReport {
  suites?: RawSuite[];
}

function truncate(str: string, max: number): string {
  return str.length <= max ? str : str.slice(0, max - 3) + '...';
}

function walkSuites(
  suites: RawSuite[] | undefined,
  path: string[],
  failures: PlaywrightFailure[]
): void {
  if (!suites) return;

  for (const suite of suites) {
    const currentPath = [...path, suite.title];

    for (const spec of suite.specs ?? []) {
      for (const test of spec.tests ?? []) {
        if (test.status !== 'failed') continue;

        for (const result of test.results ?? []) {
          if (result.status !== 'failed') continue;

          const screenshot = result.attachments?.find(
            a => a.name === 'screenshot'
          );

          failures.push({
            testTitle: spec.title,
            suitePath: currentPath,
            filePath: spec.file ?? '',
            errorMessage: truncate(result.error?.message ?? 'Unknown error', 255),
            stackTrace: result.error?.stack,
            duration: result.duration ?? 0,
            startTime: result.startTime ?? new Date().toISOString(),
            screenshotPath: screenshot?.path,
          });
        }
      }

      // specs can nest suites too
      walkSuites(spec.specs as unknown as RawSuite[], currentPath, failures);
    }

    walkSuites(suite.suites, currentPath, failures);
  }
}

export function extractFailures(resultsJsonPath: string): PlaywrightFailure[] {
  if (!fs.existsSync(resultsJsonPath)) {
    console.warn(`[ErrorExtractor] test-results.json not found at ${resultsJsonPath}`);
    return [];
  }

  let report: PlaywrightJsonReport;
  try {
    report = JSON.parse(fs.readFileSync(resultsJsonPath, 'utf-8')) as PlaywrightJsonReport;
  } catch {
    console.warn('[ErrorExtractor] Failed to parse test-results.json');
    return [];
  }

  const failures: PlaywrightFailure[] = [];
  walkSuites(report.suites, [], failures);
  return failures;
}

export function extractPassedTitles(resultsJsonPath: string): string[] {
  if (!fs.existsSync(resultsJsonPath)) return [];

  let report: PlaywrightJsonReport;
  try {
    report = JSON.parse(fs.readFileSync(resultsJsonPath, 'utf-8')) as PlaywrightJsonReport;
  } catch {
    return [];
  }

  const passed: string[] = [];

  function walkForPassed(suites: RawSuite[] | undefined): void {
    if (!suites) return;
    for (const suite of suites) {
      for (const spec of suite.specs ?? []) {
        for (const test of spec.tests ?? []) {
          if (test.status === 'passed') {
            passed.push(spec.title);
          }
        }
      }
      walkForPassed(suite.suites);
    }
  }

  walkForPassed(report.suites);
  return passed;
}
