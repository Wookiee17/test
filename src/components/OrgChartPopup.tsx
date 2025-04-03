import React from 'react';

interface OrgChartPopupProps {
  embedUrl: string;
  onClose: () => void;
}

const OrgChartPopup: React.FC<OrgChartPopupProps> = ({ embedUrl, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="relative w-full max-w-4xl h-[80vh] bg-teams rounded-lg shadow-xl border border-teams-divider">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-teams-icon hover:text-teams-icon-hover transition-colors"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
        <iframe
          src={embedUrl}
          className="w-full h-full rounded-lg"
          style={{ border: 'none' }}
          title="Organization Chart"
        />
      </div>
    </div>
  );
};

export default OrgChartPopup;
