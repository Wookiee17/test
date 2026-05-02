export interface PlaywrightFailure {
  testTitle: string;
  suitePath: string[];
  filePath: string;
  errorMessage: string;
  stackTrace: string | undefined;
  duration: number;
  startTime: string;
  screenshotPath: string | undefined;
}

export interface ErrorSignature {
  value: string; // lowercased, trimmed testTitle
}

export interface JiraTicketPayload {
  fields: {
    project: { key: string };
    summary: string;
    description: AdfDocument;
    issuetype: { name: string };
    labels: string[];
    priority: { name: string };
    [customField: string]: unknown;
  };
}

export interface AdfDocument {
  type: 'doc';
  version: 1;
  content: AdfNode[];
}

export interface AdfNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: AdfNode[];
  text?: string;
}

export interface JiraCreatedTicket {
  key: string;
  id: string;
  self: string;
  testTitle: string;
}

export interface Transition {
  id: string;
  name: string;
}

export interface RunSummary {
  created: JiraCreatedTicket[];
  commented: { key: string; testTitle: string }[];
  resolved: string[];
  failed: { testTitle: string; reason: string }[];
  runTimestamp: string;
}

export interface JiraConfig {
  project: { key: string };
  status_mapping: {
    completed: string;
    in_progress: string;
    pending: string;
  };
  field_mappings: {
    epic_link?: string;
    [key: string]: string | undefined;
  };
  epicKey?: string;
}

export interface TicketLogEntry {
  runTimestamp: string;
  testTitle: string;
  jiraKey: string;
  action: 'created' | 'commented' | 'resolved';
}
