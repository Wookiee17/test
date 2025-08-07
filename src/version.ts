// Application version information
export interface AppVersion {
  version: string;
  buildDate: string;
  environment: 'development' | 'staging' | 'production';
}

const appVersion: AppVersion = {
  version: '1.0.0', // Update this for each release
  buildDate: new Date().toISOString(),
  environment: import.meta.env.PROD 
    ? 'production' 
    : import.meta.env.VITE_APP_ENV === 'staging' 
      ? 'staging' 
      : 'development'
};

export default appVersion;
