import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { CardLoadingState, SkeletonProps } from '@/types/loading';

interface DynamicSkeletonProps {
  cardType: string;
  loadingState: CardLoadingState;
  dimensions?: {
    width: string | number;
    height: string | number;
  };
  customSkeleton?: React.ComponentType;
  animated?: boolean;
}

// Skeleton configurations for different card types
const SKELETON_CONFIGS = {
  dms: {
    elements: [
      { type: 'rect', width: '100%', height: 40, className: 'mb-4' }, // Header
      { type: 'rect', width: '100%', height: 200, className: 'mb-2' }, // Messages area
      { type: 'rect', width: '100%', height: 36, className: 'mb-2' }  // Button
    ],
    defaultHeight: 300
  },
  work: {
    elements: [
      { type: 'rect', width: '100%', height: 32, className: 'mb-3' }, // Title
      { type: 'rect', width: '80%', height: 24, className: 'mb-2' }, // Company
      { type: 'rect', width: '60%', height: 20, className: 'mb-2' }, // Duration
      { type: 'rect', width: '100%', height: 60, className: 'mb-2' }  // Description
    ],
    defaultHeight: 200
  },
  education: {
    elements: [
      { type: 'rect', width: '100%', height: 32, className: 'mb-3' }, // School
      { type: 'rect', width: '70%', height: 24, className: 'mb-2' }, // Degree
      { type: 'rect', width: '50%', height: 20, className: 'mb-2' }, // Years
      { type: 'rect', width: '100%', height: 40, className: 'mb-2' }  // Details
    ],
    defaultHeight: 150
  },
  personality: {
    elements: [
      { type: 'rect', width: '100%', height: 28, className: 'mb-3' }, // Title
      { type: 'rect', width: '100%', height: 20, className: 'mb-2' }, // Trait 1
      { type: 'rect', width: '100%', height: 20, className: 'mb-2' }, // Trait 2
      { type: 'rect', width: '100%', height: 20, className: 'mb-2' }, // Trait 3
      { type: 'rect', width: '80%', height: 20, className: 'mb-2' }  // Trait 4
    ],
    defaultHeight: 180
  },
  interests: {
    elements: [
      { type: 'rect', width: '100%', height: 28, className: 'mb-3' }, // Title
      { type: 'circle', width: 12, height: 12, className: 'mr-2' }, // Bullet
      { type: 'rect', width: '60%', height: 16, className: 'mb-2' }, // Interest 1
      { type: 'circle', width: 12, height: 12, className: 'mr-2' }, // Bullet
      { type: 'rect', width: '70%', height: 16, className: 'mb-2' }, // Interest 2
      { type: 'circle', width: 12, height: 12, className: 'mr-2' }, // Bullet
      { type: 'rect', width: '50%', height: 16, className: 'mb-2' }  // Interest 3
    ],
    defaultHeight: 120
  },
  'basic-info': {
    elements: [
      { type: 'circle', width: 64, height: 64, className: 'mb-4 mx-auto' }, // Avatar
      { type: 'rect', width: '80%', height: 24, className: 'mb-2 mx-auto' }, // Name
      { type: 'rect', width: '60%', height: 16, className: 'mb-2 mx-auto' }, // Title
      { type: 'rect', width: '100%', height: 16, className: 'mb-1' }, // Info 1
      { type: 'rect', width: '100%', height: 16, className: 'mb-1' }, // Info 2
      { type: 'rect', width: '100%', height: 16, className: 'mb-1' }  // Info 3
    ],
    defaultHeight: 200
  },
  'contact-info': {
    elements: [
      { type: 'rect', width: '100%', height: 24, className: 'mb-3' }, // Title
      { type: 'rect', width: '20%', height: 16, className: 'mb-2' }, // Label 1
      { type: 'rect', width: '70%', height: 16, className: 'mb-2' }, // Value 1
      { type: 'rect', width: '20%', height: 16, className: 'mb-2' }, // Label 2
      { type: 'rect', width: '70%', height: 16, className: 'mb-2' }, // Value 2
      { type: 'rect', width: '20%', height: 16, className: 'mb-2' }, // Label 3
      { type: 'rect', width: '70%', height: 16, className: 'mb-2' }  // Value 3
    ],
    defaultHeight: 150
  }
} as const;

type SkeletonElementType = 'rect' | 'circle' | 'text' | 'custom';

interface SkeletonElement {
  type: SkeletonElementType;
  width: string | number;
  height: string | number;
  className?: string;
  x?: number;
  y?: number;
  radius?: number;
}

const renderSkeletonElement = (element: SkeletonElement, index: number) => {
  const { type, width, height, className = '', x, y, radius } = element;
  
  const baseProps = {
    key: index,
    className: className,
    style: {
      width: typeof width === 'number' ? `${width}px` : width,
      height: typeof height === 'number' ? `${height}px` : height,
      ...(x !== undefined && { marginLeft: `${x}px` }),
      ...(y !== undefined && { marginTop: `${y}px` })
    }
  };

  switch (type) {
    case 'circle':
      return (
        <div
          {...baseProps}
          className={`${className} rounded-full`}
          style={{
            ...baseProps.style,
            width: typeof width === 'number' ? `${width}px` : width,
            height: typeof height === 'number' ? `${height}px` : height,
            borderRadius: radius || '50%'
          }}
        />
      );
    case 'rect':
    default:
      return <Skeleton {...baseProps} />;
  }
};

export const DynamicSkeleton: React.FC<DynamicSkeletonProps> = ({
  cardType,
  loadingState,
  dimensions,
  customSkeleton,
  animated = true
}) => {
  // Use custom skeleton if provided
  if (customSkeleton) {
    const CustomSkeleton = customSkeleton;
    return <CustomSkeleton width={dimensions?.width} height={dimensions?.height} animated={animated} />;
  }

  // Get configuration for card type
  const config = SKELETON_CONFIGS[cardType as keyof typeof SKELETON_CONFIGS];
  
  // Fallback to basic skeleton if no config found
  if (!config) {
    return (
      <div 
        className="p-4 bg-teams-secondary rounded-lg border border-teams-border"
        style={{
          width: dimensions?.width || '100%',
          height: dimensions?.height || 200
        }}
      >
        <Skeleton 
          className="w-full h-full" 
          animated={animated}
        />
      </div>
    );
  }

  // Calculate container dimensions
  const containerHeight = dimensions?.height || config.defaultHeight;
  const containerWidth = dimensions?.width || '100%';

  return (
    <div 
      className="p-4 bg-teams-secondary rounded-lg border border-teams-border"
      style={{
        width: containerWidth,
        height: containerHeight,
        minHeight: config.defaultHeight
      }}
    >
      <div className="space-y-2">
        {config.elements.map((element, index) => 
          renderSkeletonElement(element, index)
        )}
      </div>
      
      {/* Loading indicator for debugging */}
      {import.meta.env.DEV && (
        <div className="text-xs text-gray-500 mt-2 opacity-50">
          Loading {cardType}... ({Math.floor((Date.now() - loadingState.startTime) / 1000)}s)
        </div>
      )}
    </div>
  );
};

// Export a basic skeleton for fallback cases
export const BasicSkeleton: React.FC<SkeletonProps> = ({ 
  width = '100%', 
  height = 200, 
  animated = true 
}) => {
  return (
    <div 
      className="p-4 bg-teams-secondary rounded-lg border border-teams-border"
      style={{
        width: typeof width === 'number' ? `${width}px` : width,
        height: typeof height === 'number' ? `${height}px` : height
      }}
    >
      <Skeleton className="w-full h-full" animated={animated} />
    </div>
  );
};

export default DynamicSkeleton;
