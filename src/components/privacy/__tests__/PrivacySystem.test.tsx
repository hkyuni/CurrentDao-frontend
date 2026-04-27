import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { PrivacyPanel } from '../PrivacyPanel'
import { usePrivacyControls } from '../../../hooks/usePrivacyControls'

// Mock the hook
jest.mock('../../../hooks/usePrivacyControls')
const mockUsePrivacyControls = usePrivacyControls as jest.MockedFunction<typeof usePrivacyControls>

// Mock the child components
jest.mock('../ConsentManager', () => ({
  ConsentManager: () => <div data-testid="consent-manager">ConsentManager</div>
}))

jest.mock('../DataExport', () => ({
  DataExport: () => <div data-testid="data-export">DataExport</div>
}))

jest.mock('../CookieManager', () => ({
  CookieManager: () => <div data-testid="cookie-manager">CookieManager</div>
}))

describe('PrivacyPanel', () => {
  const defaultProps = {
    settings: {
      dataCollection: true,
      analytics: false,
      marketing: false,
      thirdPartySharing: false,
      cookies: {
        essential: true,
        functional: false,
        analytics: false,
        marketing: false,
      },
      dataRetention: {
        profileData: 365,
        transactionData: 2555,
        analyticsData: 180,
      },
      encryptionEnabled: true,
      rightToBeForgotten: false,
    },
    consentData: {
      consents: [],
      lastUpdated: new Date(),
      version: '1.0',
      ipAddress: '127.0.0.1',
      userAgent: 'test-agent',
    },
    isLoading: false,
    error: null,
    updateSettings: jest.fn(),
    grantConsent: jest.fn(),
    revokeConsent: jest.fn(),
    exportData: jest.fn(),
    deleteAccount: jest.fn(),
    encryptData: jest.fn(),
    decryptData: jest.fn(),
    isConsentValid: jest.fn(() => true),
  }

  beforeEach(() => {
    mockUsePrivacyControls.mockReturnValue(defaultProps)
  })

  it('renders privacy panel with overview tab active', () => {
    render(<PrivacyPanel />)
    
    expect(screen.getByText('Privacy & Data Protection')).toBeInTheDocument()
    expect(screen.getByText('Manage your privacy settings and data preferences')).toBeInTheDocument()
    expect(screen.getByText('Overview')).toBeInTheDocument()
    expect(screen.getByText('Consent Management')).toBeInTheDocument()
    expect(screen.getByText('Data Export')).toBeInTheDocument()
    expect(screen.getByText('Cookie Settings')).toBeInTheDocument()
  })

  it('displays data collection settings', () => {
    render(<PrivacyPanel />)
    
    expect(screen.getByText('Data Collection')).toBeInTheDocument()
    expect(screen.getByText('Allow data collection')).toBeInTheDocument()
    expect(screen.getByText('Analytics tracking')).toBeInTheDocument()
    expect(screen.getByText('Marketing communications')).toBeInTheDocument()
  })

  it('displays encryption settings', () => {
    render(<PrivacyPanel />)
    
    expect(screen.getByText('Security & Encryption')).toBeInTheDocument()
    expect(screen.getByText('End-to-end encryption')).toBeInTheDocument()
  })

  it('displays data retention settings', () => {
    render(<PrivacyPanel />)
    
    expect(screen.getByText('Data Retention')).toBeInTheDocument()
    expect(screen.getByText('Profile Data')).toBeInTheDocument()
    expect(screen.getByText('Transaction Data')).toBeInTheDocument()
    expect(screen.getByText('Analytics Data')).toBeInTheDocument()
  })

  it('displays right to be forgotten section', () => {
    render(<PrivacyPanel />)
    
    expect(screen.getByText('Right to be Forgotten')).toBeInTheDocument()
    expect(screen.getByText('Enable account deletion')).toBeInTheDocument()
  })

  it('switches to consent management tab', () => {
    render(<PrivacyPanel />)
    
    const consentTab = screen.getByText('Consent Management')
    fireEvent.click(consentTab)
    
    expect(screen.getByTestId('consent-manager')).toBeInTheDocument()
  })

  it('switches to data export tab', () => {
    render(<PrivacyPanel />)
    
    const exportTab = screen.getByText('Data Export')
    fireEvent.click(exportTab)
    
    expect(screen.getByTestId('data-export')).toBeInTheDocument()
  })

  it('switches to cookie settings tab', () => {
    render(<PrivacyPanel />)
    
    const cookieTab = screen.getByText('Cookie Settings')
    fireEvent.click(cookieTab)
    
    expect(screen.getByTestId('cookie-manager')).toBeInTheDocument()
  })

  it('shows delete account confirmation when right to be forgotten is enabled', async () => {
    const settingsWithDeletion = {
      ...defaultProps.settings,
      rightToBeForgotten: true,
    }
    
    mockUsePrivacyControls.mockReturnValue({
      ...defaultProps,
      settings: settingsWithDeletion,
    })

    render(<PrivacyPanel />)
    
    const deleteButton = screen.getByText('Delete My Account')
    fireEvent.click(deleteButton)
    
    await waitFor(() => {
      expect(screen.getByText('Delete Account')).toBeInTheDocument()
      expect(screen.getByText(/This action cannot be undone/)).toBeInTheDocument()
    })
  })

  it('displays error message when error is present', () => {
    mockUsePrivacyControls.mockReturnValue({
      ...defaultProps,
      error: 'Test error message',
    })

    render(<PrivacyPanel />)
    
    expect(screen.getByText('Error')).toBeInTheDocument()
    expect(screen.getByText('Test error message')).toBeInTheDocument()
  })

  it('calls updateSettings when setting is changed', async () => {
    render(<PrivacyPanel />)
    
    const dataCollectionCheckbox = screen.getByLabelText('Allow data collection')
    fireEvent.click(dataCollectionCheckbox)
    
    await waitFor(() => {
      expect(defaultProps.updateSettings).toHaveBeenCalledWith({
        ...defaultProps.settings,
        dataCollection: false,
      })
    })
  })

  it('displays loading state correctly', () => {
    mockUsePrivacyControls.mockReturnValue({
      ...defaultProps,
      isLoading: true,
    })

    render(<PrivacyPanel />)
    
    // Check that disabled elements are present during loading
    const checkboxes = screen.getAllByRole('checkbox')
    checkboxes.forEach(checkbox => {
      expect(checkbox).toBeDisabled()
    })
  })
})
