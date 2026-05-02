import fs from 'fs';
import path from 'path';
import type { TicketLogEntry } from './types.js';

const LOG_PATH = path.resolve(process.cwd(), 'tests/e2e/reports/jira-tickets.log');

export function appendToLog(entry: TicketLogEntry): void {
  const dir = path.dirname(LOG_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.appendFileSync(LOG_PATH, JSON.stringify(entry) + '\n', 'utf-8');
}

export function readLog(): TicketLogEntry[] {
  if (!fs.existsSync(LOG_PATH)) return [];

  const lines = fs.readFileSync(LOG_PATH, 'utf-8').split('\n').filter(Boolean);
  const entries: TicketLogEntry[] = [];

  for (const line of lines) {
    try {
      entries.push(JSON.parse(line) as TicketLogEntry);
    } catch {
      // skip malformed lines
    }
  }

  return entries;
}
