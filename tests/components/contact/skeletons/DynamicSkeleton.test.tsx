import { render, screen } from '@testing-library/react';
import { DynamicSkeleton } from '@/components/contact/skeletons/DynamicSkeleton';
import { CardLoadingState } from '@/types/loading';

describe('DynamicSkeleton', () => {
  const mockLoadingState: CardLoadingState = {
    id: 'test-card',
    status: 'loading',
    startTime: Date.now()
  };

  it('should render skeleton for DMs card type', () => {
    render(
      <DynamicSkeleton
        cardType="dms"
        loadingState={mockLoadingState}
      />
    );

    // Check for DMs skeleton elements
    expect(screen.getByRole('generic')).toBeInTheDocument();
    // Should have multiple skeleton elements for DMs card structure
    const skeletonElements = document.querySelectorAll('[class*="bg-gray-300"]');
    expect(skeletonElements.length).toBeGreaterThan(0);
  });

  it('should render skeleton for work card type', () => {
    render(
      <DynamicSkeleton
        cardType="work"
        loadingState={mockLoadingState}
      />
    );

    expect(screen.getByRole('generic')).toBeInTheDocument();
    // Should have skeleton elements for work card structure
    const skeletonElements = document.querySelectorAll('[class*="bg-gray-300"]');
    expect(skeletonElements.length).toBeGreaterThan(0);
  });

  it('should render skeleton for education card type', () => {
    render(
      <DynamicSkeleton
        cardType="education"
        loadingState={mockLoadingState}
      />
    );

    expect(screen.getByRole('generic')).toBeInTheDocument();
    const skeletonElements = document.querySelectorAll('[class*="bg-gray-300"]');
    expect(skeletonElements.length).toBeGreaterThan(0);
  });

  it('should render skeleton for basic-info card type', () => {
    render(
      <DynamicSkeleton
        cardType="basic-info"
        loadingState={mockLoadingState}
      />
    );

    expect(screen.getByRole('generic')).toBeInTheDocument();
    // Should have circular skeleton for avatar
    const circularElements = document.querySelectorAll('.rounded-full');
    expect(circularElements.length).toBeGreaterThan(0);
  });

  it('should use custom dimensions when provided', () => {
    const customDimensions = { width: 400, height: 250 };
    
    render(
      <DynamicSkeleton
        cardType="dms"
        loadingState={mockLoadingState}
        dimensions={customDimensions}
      />
    );

    const container = screen.getByRole('generic').parentElement;
    expect(container).toHaveStyle({
      width: '400px',
      height: '250px'
    });
  });

  it('should use custom skeleton component when provided', () => {
    const CustomSkeleton = ({ width, height }: { width?: string | number; height?: string | number }) => (
      <div data-testid="custom-skeleton" style={{ width, height }}>
        Custom Skeleton
      </div>
    );

    render(
      <DynamicSkeleton
        cardType="dms"
        loadingState={mockLoadingState}
        customSkeleton={CustomSkeleton}
      />
    );

    expect(screen.getByTestId('custom-skeleton')).toBeInTheDocument();
    expect(screen.getByText('Custom Skeleton')).toBeInTheDocument();
  });

  it('should render fallback skeleton for unknown card type', () => {
    render(
      <DynamicSkeleton
        cardType="unknown-card"
        loadingState={mockLoadingState}
      />
    );

    expect(screen.getByRole('generic')).toBeInTheDocument();
    // Should render basic skeleton as fallback
    const skeletonElements = document.querySelectorAll('[class*="bg-gray-300"]');
    expect(skeletonElements.length).toBeGreaterThan(0);
  });

  it('should show debug info in development mode', () => {
    const originalDev = import.meta.env.DEV;
    Object.defineProperty(import.meta.env, 'DEV', { value: true });

    render(
      <DynamicSkeleton
        cardType="dms"
        loadingState={mockLoadingState}
      />
    );

    // Should show debug loading indicator
    expect(screen.getByText(/Loading dms.../)).toBeInTheDocument();

    // Restore original value
    Object.defineProperty(import.meta.env, 'DEV', { value: originalDev });
  });

  it('should not show debug info in production mode', () => {
    const originalDev = import.meta.env.DEV;
    Object.defineProperty(import.meta.env, 'DEV', { value: false });

    render(
      <DynamicSkeleton
        cardType="dms"
        loadingState={mockLoadingState}
      />
    );

    // Should not show debug loading indicator
    expect(screen.queryByText(/Loading dms.../)).not.toBeInTheDocument();

    // Restore original value
    Object.defineProperty(import.meta.env, 'DEV', { value: originalDev });
  });

  it('should display loading time in debug mode', () => {
    const originalDev = import.meta.env.DEV;
    Object.defineProperty(import.meta.env, 'DEV', { value: true });

    const pastLoadingState: CardLoadingState = {
      id: 'test-card',
      status: 'loading',
      startTime: Date.now() - 2000 // Started 2 seconds ago
    };

    render(
      <DynamicSkeleton
        cardType="dms"
        loadingState={pastLoadingState}
      />
    );

    // Should show loading time (approximately 2 seconds)
    expect(screen.getByText(/Loading dms... \(2s\)/)).toBeInTheDocument();

    // Restore original value
    Object.defineProperty(import.meta.env, 'DEV', { value: originalDev });
  });

  it('should have correct CSS classes for card container', () => {
    render(
      <DynamicSkeleton
        cardType="dms"
        loadingState={mockLoadingState}
      />
    );

    const container = screen.getByRole('generic').parentElement;
    expect(container).toHaveClass('bg-teams-secondary');
    expect(container).toHaveClass('rounded-lg');
    expect(container).toHaveClass('border');
    expect(container).toHaveClass('border-teams-border');
  });

  it('should respect animation prop', () => {
    render(
      <DynamicSkeleton
        cardType="dms"
        loadingState={mockLoadingState}
        animated={false}
      />
    );

    // Should still render skeleton but without animation
    expect(screen.getByRole('generic')).toBeInTheDocument();
    const skeletonElements = document.querySelectorAll('[class*="bg-gray-300"]');
    expect(skeletonElements.length).toBeGreaterThan(0);
  });

  it('should render different skeleton structures for different card types', () => {
    const { rerender } = render(
      <DynamicSkeleton
        cardType="basic-info"
        loadingState={mockLoadingState}
      />
    );

    // basic-info should have circular avatar skeleton
    let circularElements = document.querySelectorAll('.rounded-full');
    expect(circularElements.length).toBeGreaterThan(0);

    // Switch to work card
    rerender(
      <DynamicSkeleton
        cardType="work"
        loadingState={mockLoadingState}
      />
    );

    // work should have rectangular skeletons
    const rectElements = document.querySelectorAll('[class*="bg-gray-300"]');
    expect(rectElements.length).toBeGreaterThan(0);
  });

  it('should handle string dimensions', () => {
    render(
      <DynamicSkeleton
        cardType="dms"
        loadingState={mockLoadingState}
        dimensions={{ width: '100%', height: '300px' }}
      />
    );

    const container = screen.getByRole('generic').parentElement;
    expect(container).toHaveStyle({
      width: '100%',
      height: '300px'
    });
  });

  it('should have minimum height for card type', () => {
    render(
      <DynamicSkeleton
        cardType="dms"
        loadingState={mockLoadingState}
      />
    );

    const container = screen.getByRole('generic').parentElement;
    // DMs card has default height of 300px
    expect(container).toHaveStyle({
      minHeight: '300px'
    });
  });
});
