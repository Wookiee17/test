import React from 'react';
import { Text, tokens } from '@fluentui/react-components';
import appVersion from '../../version';

const VersionInfo: React.FC = () => {
  return (
    <div style={{
      position: 'fixed',
      bottom: '8px',
      right: '16px',
      padding: '4px 8px',
      backgroundColor: tokens.colorNeutralBackground1,
      borderRadius: '4px',
      boxShadow: tokens.shadow4,
      zIndex: 1000,
      fontSize: '12px',
      color: tokens.colorNeutralForeground2,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-end',
      gap: '2px'
    }}>
      <Text>v{appVersion.version}</Text>
      {/* {appVersion.environment !== 'production' && (
        <Text style={{ 
          fontSize: '10px',
          color: appVersion.environment === 'staging' 
            ? tokens.colorPaletteBlueForeground2 
            : tokens.colorPaletteRedForeground2
        }}>
          {appVersion.environment.toUpperCase()}
        </Text>
      )} */}
    </div>
  );
};

export default VersionInfo;
