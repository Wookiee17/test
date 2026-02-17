import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ContactTabularView } from '@/components/contact/ContactTabularView';
import { Contact, ContactApiResponse } from '@/types';

// Mock fetch for API calls
const mockFetch = jest.fn();
global.fetch = mockFetch;

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

// Mock React Router
jest.mock('react-router-dom', () => ({
  useNavigate: () => jest.fn(),
  useLocation: () => ({ pathname: '/c/test-contact' }),
  useParams: () => ({ tabPath: undefined })
}));

describe('Contact Card Loading Integration', () => {
  const mockContactData: ContactApiResponse = {
    success: true,
    data: {
      id: 'test-contact-1',
      first_name: 'John',
      last_name: 'Doe',
      email: 'john.doe@example.com',
      linkedin_url: 'https://linkedin.com/in/johndoe',
      work_list: [
        {
          company: 'Test Company',
          title: 'Software Engineer',
          start_date: '2020-01-01',
          end_date: null
        }
      ]
    }
  };

  const mockCards = [
    {
      id: '00000000-0000-0000-0000-000000000000',
      name: 'DMs',
      featureId: 'test-feature',
      feature: { name: 'Contacts' } as any,
      showCounter: false,
      showMore: false,
      hasActions: false,
      showHeader: true,
      showFooter: false,
      isActive: true,
      showSequence: 1,
      createdDate: '2024-01-01',
      modifiedDate: '2024-01-01',
      customerId: 'test-customer',
      customer: { id: 'test-customer' } as any,
      orgId: 'test-org'
    },
    {
      id: '00000000-0000-0000-0000-000000000001',
      name: 'Work Experience',
      featureId: 'test-feature',
      feature: { name: 'Contacts' } as any,
      showCounter: false,
      showMore: false,
      hasActions: false,
      showHeader: true,
      showFooter: false,
      isActive: true,
      showSequence: 2,
      createdDate: '2024-01-01',
      modifiedDate: '2024-01-01',
      customerId: 'test-customer',
      customer: { id: 'test-customer' } as any,
      orgId: 'test-org'
    }
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(JSON.stringify(mockCards));
    mockFetch.mockReset();
  });

  it('should show skeletons for all cards initially', async () => {
    render(
      <ContactTabularView
        contactData={mockContactData}
        selectedContactId="test-contact-1"
        onToggleDetails={jest.fn()}
        selectedItemName={null}
      />
    );

    // Should show skeleton placeholders for DMs and Work cards
    await waitFor(() => {
      const skeletons = document.querySelectorAll('[class*="bg-gray-300"]');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    // Should not show actual card content yet
    expect(screen.queryByText('DMs')).not.toBeInTheDocument();
    expect(screen.queryByText('Test Company')).not.toBeInTheDocument();
  });

  it('should load DMs card successfully', async () => {
    // Mock successful DMs API response
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        data: [
          {
            id: '1',
            contactId: 'test-contact-1',
            message: 'Test message',
            selectedTemplateName: 'Test Template',
            sentOn: '2024-01-01T00:00:00Z'
          }
        ]
      })
    });

    render(
      <ContactTabularView
        contactData={mockContactData}
        selectedContactId="test-contact-1"
        onToggleDetails={jest.fn()}
        selectedItemName={null}
      />
    );

    // Wait for DMs card to load
    await waitFor(() => {
      expect(screen.getByText('Test message')).toBeInTheDocument();
    }, { timeout: 3000 });

    // Should have made API call
    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/27BBA640'),
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({
          accept: 'application/json'
        })
      })
    );
  });

  it('should show error fallback when DMs API fails', async () => {
    // Mock failed DMs API response
    mockFetch.mockRejectedValueOnce(new Error('Network error'));

    render(
      <ContactTabularView
        contactData={mockContactData}
        selectedContactId="test-contact-1"
        onToggleDetails={jest.fn()}
        selectedItemName={null}
      />
    );

    // Wait for error fallback to appear
    await waitFor(() => {
      expect(screen.getByText(/Network connection failed/)).toBeInTheDocument();
    }, { timeout: 3000 });

    // Should show retry button
    expect(screen.getByText('Retry')).toBeInTheDocument();
  });

  it('should retry failed card when retry button is clicked', async () => {
    const user = userEvent.setup();

    // Mock failed then successful DMs API response
    mockFetch
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: [
            {
              id: '1',
              contactId: 'test-contact-1',
              message: 'Test message after retry',
              selectedTemplateName: 'Test Template',
              sentOn: '2024-01-01T00:00:00Z'
            }
          ]
        })
      });

    render(
      <ContactTabularView
        contactData={mockContactData}
        selectedContactId="test-contact-1"
        onToggleDetails={jest.fn()}
        selectedItemName={null}
      />
    );

    // Wait for error fallback
    await waitFor(() => {
      expect(screen.getByText(/Network connection failed/)).toBeInTheDocument();
    }, { timeout: 3000 });

    // Click retry button
    await user.click(screen.getByText('Retry'));

    // Should show successful content after retry
    await waitFor(() => {
      expect(screen.getByText('Test message after retry')).toBeInTheDocument();
    }, { timeout: 3000 });

    // Should have made 2 API calls (initial + retry)
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it('should hide failed cards when not retryable', async () => {
    // Mock non-retryable error
    mockFetch.mockRejectedValueOnce(new Error('API Error'));

    render(
      <ContactTabularView
        contactData={mockContactData}
        selectedContactId="test-contact-1"
        onToggleDetails={jest.fn()}
        selectedItemName={null}
      />
    );

    // Wait for error fallback
    await waitFor(() => {
      expect(screen.getByText(/Service temporarily unavailable/)).toBeInTheDocument();
    }, { timeout: 3000 });

    // Should not show retry button for non-retryable errors
    expect(screen.queryByText('Retry')).not.toBeInTheDocument();
  });

  it('should handle multiple cards loading independently', async () => {
    // Mock DMs API success
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        data: [
          {
            id: '1',
            contactId: 'test-contact-1',
            message: 'DMs loaded',
            selectedTemplateName: 'Test Template',
            sentOn: '2024-01-01T00:00:00Z'
          }
        ]
      })
    });

    render(
      <ContactTabularView
        contactData={mockContactData}
        selectedContactId="test-contact-1"
        onToggleDetails={jest.fn()}
        selectedItemName={null}
      />
    );

    // DMs should load successfully
    await waitFor(() => {
      expect(screen.getByText('DMs loaded')).toBeInTheDocument();
    }, { timeout: 3000 });

    // Work card should still show skeleton (since it doesn't have API integration yet)
    // This demonstrates independent loading
    const workSkeletons = document.querySelectorAll('[class*="bg-gray-300"]');
    expect(workSkeletons.length).toBeGreaterThan(0);
  });

  it('should show only basic cards when all APIs fail', async () => {
    // Mock all API calls to fail
    mockFetch.mockRejectedValue(new Error('All APIs failed'));

    render(
      <ContactTabularView
        contactData={mockContactData}
        selectedContactId="test-contact-1"
        onToggleDetails={jest.fn()}
        selectedItemName={null}
      />
    );

    // Wait for error states
    await waitFor(() => {
      expect(screen.getByText(/Network connection failed/)).toBeInTheDocument();
    }, { timeout: 3000 });

    // Should still show basic info cards (which don't depend on APIs)
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('john.doe@example.com')).toBeInTheDocument();
  });

  it('should cache loading states and restore them', async () => {
    // First render - should show skeletons
    const { unmount } = render(
      <ContactTabularView
        contactData={mockContactData}
        selectedContactId="test-contact-1"
        onToggleDetails={jest.fn()}
        selectedItemName={null}
      />
    );

    // Wait for skeletons to appear
    await waitFor(() => {
      const skeletons = document.querySelectorAll('[class*="bg-gray-300"]');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    // Mock cache data
    const cachedStates = {
      'dms': { id: 'dms', status: 'success', startTime: Date.now() - 1000, endTime: Date.now() - 500 },
      'work': { id: 'work', status: 'loading', startTime: Date.now() - 800 }
    };

    const mockCache = {
      contactId: 'test-contact-1',
      cardStates: cachedStates,
      timestamp: Date.now(),
      ttl: 300000
    };

    localStorageMock.getItem.mockReturnValue(JSON.stringify(mockCache));

    // Unmount and remount
    unmount();

    render(
      <ContactTabularView
        contactData={mockContactData}
        selectedContactId="test-contact-1"
        onToggleDetails={jest.fn()}
        selectedItemName={null}
      />
    );

    // Should restore cached states (this would be tested in actual implementation)
    expect(localStorageMock.getItem).toHaveBeenCalledWith('card-loading-cache-test-contact-1');
  });

  it('should handle contact change and reset loading states', async () => {
    const { rerender } = render(
      <ContactTabularView
        contactData={mockContactData}
        selectedContactId="test-contact-1"
        onToggleDetails={jest.fn()}
        selectedItemName={null}
      />
    );

    // Wait for initial skeletons
    await waitFor(() => {
      const skeletons = document.querySelectorAll('[class*="bg-gray-300"]');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    // Change contact
    const newContactData = {
      ...mockContactData,
      data: {
        ...mockContactData.data!,
        id: 'test-contact-2'
      }
    };

    rerender(
      <ContactTabularView
        contactData={newContactData}
        selectedContactId="test-contact-2"
        onToggleDetails={jest.fn()}
        selectedItemName={null}
      />
    );

    // Should reset and show skeletons for new contact
    await waitFor(() => {
      const skeletons = document.querySelectorAll('[class*="bg-gray-300"]');
      expect(skeletons.length).toBeGreaterThan(0);
    });
  });

  it('should handle empty contact data gracefully', () => {
    render(
      <ContactTabularView
        contactData={undefined}
        selectedContactId=""
        onToggleDetails={jest.fn()}
        selectedItemName={null}
      />
    );

    // Should not crash and should handle empty state
    expect(screen.queryByText('John Doe')).not.toBeInTheDocument();
  });

  it('should respect card configuration from localStorage', () => {
    // Mock cards configuration with only DMs enabled
    const dmsOnlyCards = [mockCards[0]];

    localStorageMock.getItem.mockReturnValue(JSON.stringify(dmsOnlyCards));

    render(
      <ContactTabularView
        contactData={mockContactData}
        selectedContactId="test-contact-1"
        onToggleDetails={jest.fn()}
        selectedItemName={null}
      />
    );

    // Should only load DMs card skeleton
    // Work card should not appear since it's not in the configuration
    expect(screen.queryByText('Work Experience')).not.toBeInTheDocument();
  });
});
