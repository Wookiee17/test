interface HubSpotIconProps {
  className?: string;
  size?: number;
}

export default function HubSpotIcon({ className = "", size = 16 }: HubSpotIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      fill="currentColor"
    >
      {/* HubSpot sprocket logo */}
      <path d="M16.75 7.56V5.48a2.22 2.22 0 0 0 1.27-2A2.24 2.24 0 0 0 15.78 1.2a2.24 2.24 0 0 0-2.24 2.24 2.22 2.22 0 0 0 1.27 2v2.12a5.67 5.67 0 0 0-2.77 1.35L5.71 4.2a2.1 2.1 0 0 0 .06-.49A2.12 2.12 0 1 0 3.65 5.83a2.1 2.1 0 0 0 .93-.22l6.24 4.67a5.66 5.66 0 0 0-.64 6.41l-1.88 1.88a1.88 1.88 0 0 0-.55-.09 1.92 1.92 0 1 0 1.92 1.92 1.88 1.88 0 0 0-.09-.55l1.85-1.85a5.7 5.7 0 1 0 5.26-10.44zm-1 8.68a3.07 3.07 0 1 1 3.07-3.07 3.07 3.07 0 0 1-3.08 3.07z" />
    </svg>
  );
}
