// Application version information
export interface AppVersion {
  version: string;
  buildDate: string;
  environment: "development" | "staging" | "production";
}

// Generate a stable build date that doesn't change on every load
// This prevents version mismatches caused by changing timestamps
const getBuildDate = () => {
  // Use current date but remove hours/minutes/seconds to make it stable per day
  const now = new Date();
  return new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).toISOString();
};

const environment = import.meta.env.PROD
  ? "production"
  : import.meta.env.VITE_APP_ENV === "staging"
  ? "staging"
  : "development";

// Use environment-specific versioning to prevent conflicts between environments
const appVersion: AppVersion = {
  version: `1.1.27-${environment}`, // Environment-specific version
  buildDate: getBuildDate(),
  environment: environment,
};

export default appVersion;
