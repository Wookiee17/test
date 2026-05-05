import fs from 'fs';
import path from 'path';
import yaml from 'js-yaml';
import type { JiraConfig } from './types.js';

const CONFIG_PATH = path.resolve(process.cwd(), 'jira-config.yml');

const DEFAULTS: JiraConfig = {
  project: { key: 'SAL' },
  status_mapping: {
    completed: 'Done',
    in_progress: 'In Progress',
    pending: 'To Do',
  },
  field_mappings: {
    epic_link: 'customfield_10014',
  },
};

import { execSync } from 'child_process';

function deriveEpicKeyFromBranch(): string | undefined {
  try {
    const branch: string = execSync('git rev-parse --abbrev-ref HEAD', { encoding: 'utf-8' }).trim();
    const match = branch.match(/SAL-(\d+)/i);
    return match ? `SAL-${match[1]}` : undefined;
  } catch {
    return undefined;
  }
}

export function loadJiraConfig(): JiraConfig {
  if (!fs.existsSync(CONFIG_PATH)) {
    console.warn('[JiraConfig] jira-config.yml not found — using defaults');
    return { ...DEFAULTS, epicKey: deriveEpicKeyFromBranch() };
  }

  try {
    const raw = yaml.load(fs.readFileSync(CONFIG_PATH, 'utf-8')) as Record<string, unknown>;

    const projectKey =
      (raw?.project as Record<string, unknown>)?.key as string | undefined ??
      DEFAULTS.project.key;

    const statusMapping = (raw?.status_mapping as Record<string, string> | undefined) ?? {};
    const fieldMappings = (raw?.field_mappings as Record<string, string> | undefined) ?? {};

    const epicKey =
      (raw?.epic_key as string | undefined) ??
      ((raw?.defaults as Record<string, unknown>)?.task as Record<string, unknown>)
        ?.custom_fields as string | undefined ??
      deriveEpicKeyFromBranch();

    return {
      project: { key: projectKey },
      status_mapping: {
        completed: statusMapping.completed ?? DEFAULTS.status_mapping.completed,
        in_progress: statusMapping.in_progress ?? DEFAULTS.status_mapping.in_progress,
        pending: statusMapping.pending ?? DEFAULTS.status_mapping.pending,
      },
      field_mappings: {
        epic_link: fieldMappings.epic_link ?? DEFAULTS.field_mappings.epic_link,
        ...fieldMappings,
      },
      epicKey: typeof epicKey === 'string' ? epicKey : deriveEpicKeyFromBranch(),
    };
  } catch (err) {
    console.warn('[JiraConfig] Failed to parse jira-config.yml — using defaults:', err);
    return { ...DEFAULTS, epicKey: deriveEpicKeyFromBranch() };
  }
}
