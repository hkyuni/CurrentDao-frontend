'use client'

import { useState } from 'react'
import { Check, X, Clock, AlertCircle, FileText, Shield } from 'lucide-react'
import { ConsentData } from '../../types/privacy'

interface ConsentManagerProps {
  consentData: ConsentData
  onGrantConsent: (consentType: string, granted: boolean) => Promise<void>
  onRevokeConsent: (consentType: string) => Promise<void>
  isConsentValid: (consentType: string) => boolean
  isLoading: boolean
}

export function ConsentManager({
  consentData,
  onGrantConsent,
  onRevokeConsent,
  isConsentValid,
  isLoading,
}: ConsentManagerProps) {
  const [showDetails, setShowDetails] = useState<string | null>(null)

  const consentCategories = [
    {
      type: 'data_processing',
      title: 'Data Processing',
      description: 'Processing your personal data to provide and improve our services',
      required: true,
      details: [
        'Store and process your account information',
        'Analyze usage patterns to improve service quality',
        'Maintain system security and prevent fraud',
        'Provide customer support and troubleshooting',
      ],
    },
    {
      type: 'cookies',
      title: 'Cookie Usage',
      description: 'Using cookies to enhance your experience and remember preferences',
      required: true,
      details: [
        'Essential cookies for website functionality',
        'Preference cookies for personalized experience',
        'Security cookies for authentication',
        'Session management for user state',
      ],
    },
    {
      type: 'analytics',
      title: 'Analytics & Tracking',
      description: 'Anonymous analytics to help us understand how our platform is used',
      required: false,
      details: [
        'Anonymous usage statistics',
        'Performance monitoring',
        'Error tracking and debugging',
        'Feature usage analysis',
      ],
    },
    {
      type: 'marketing',
      title: 'Marketing Communications',
      description: 'Receiving updates about new features, promotions, and platform news',
      required: false,
      details: [
        'Email newsletters and updates',
        'Product announcements',
        'Special offers and promotions',
        'Event invitations',
      ],
    },
    {
      type: 'third_party_sharing',
      title: 'Third-Party Data Sharing',
      description: 'Sharing data with trusted partners to enhance services',
      required: false,
      details: [
        'Payment processors for transactions',
        'Analytics providers for insights',
        'Service partners for enhanced features',
        'Legal compliance requirements',
      ],
    },
  ]

  const getConsentStatus = (consentType: string) => {
    const consent = consentData.consents.find(c => c.type === consentType)
    return {
      granted: consent?.granted || false,
      timestamp: consent?.timestamp,
      isValid: isConsentValid(consentType),
    }
  }

  const handleConsentChange = async (consentType: string, granted: boolean) => {
    try {
      await onGrantConsent(consentType, granted)
    } catch (error) {
      console.error('Failed to update consent:', error)
    }
  }

  const handleRevokeConsent = async (consentType: string) => {
    try {
      await onRevokeConsent(consentType)
    } catch (error) {
      console.error('Failed to revoke consent:', error)
    }
  }

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  return (
    <div className="space-y-6">
      {/* Consent Summary */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-start gap-3">
          <Shield className="w-6 h-6 text-blue-600 mt-1" />
          <div>
            <h2 className="text-lg font-semibold text-blue-900">GDPR Compliance</h2>
            <p className="text-blue-800 mt-1">
              Your consent is required for data processing. You can withdraw consent at any time.
              All consents are valid for 365 days and must be renewed.
            </p>
          </div>
        </div>
      </div>

      {/* Consent Categories */}
      <div className="space-y-4">
        {consentCategories.map((category) => {
          const status = getConsentStatus(category.type)
          const isExpired = !status.isValid && status.granted

          return (
            <div
              key={category.type}
              className={`border rounded-lg p-6 transition-colors ${
                isExpired
                  ? 'border-yellow-300 bg-yellow-50'
                  : status.granted
                  ? 'border-green-300 bg-green-50'
                  : 'border-gray-200 bg-white'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {category.title}
                    </h3>
                    {category.required && (
                      <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded">
                        Required
                      </span>
                    )}
                    {isExpired && (
                      <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Expired
                      </span>
                    )}
                  </div>
                  <p className="text-gray-600 mb-3">{category.description}</p>
                  
                  {status.timestamp && (
                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
                      <Clock className="w-4 h-4" />
                      <span>
                        Last consent: {formatDate(status.timestamp)}
                        {status.isValid ? ' (Valid)' : ' (Expired)'}
                      </span>
                    </div>
                  )}

                  {showDetails === category.type && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <h4 className="font-medium text-gray-900 mb-2">What this includes:</h4>
                      <ul className="space-y-1">
                        {category.details.map((detail, index) => (
                          <li key={index} className="flex items-start gap-2 text-sm text-gray-600">
                            <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                            {detail}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 ml-4">
                  {status.granted ? (
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                        <Check className="w-5 h-5 text-green-600" />
                      </div>
                      <span className="text-sm font-medium text-green-800">Granted</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                        <X className="w-5 h-5 text-gray-600" />
                      </div>
                      <span className="text-sm font-medium text-gray-800">Not Granted</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
                <button
                  onClick={() => setShowDetails(showDetails === category.type ? null : category.type)}
                  className="text-sm text-blue-600 hover:text-blue-800 transition-colors"
                >
                  {showDetails === category.type ? 'Hide Details' : 'Show Details'}
                </button>

                <div className="flex gap-2">
                  {!status.granted && (
                    <button
                      onClick={() => handleConsentChange(category.type, true)}
                      disabled={isLoading || category.required}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Grant Consent
                    </button>
                  )}
                  
                  {status.granted && !category.required && (
                    <button
                      onClick={() => handleRevokeConsent(category.type)}
                      disabled={isLoading}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Revoke Consent
                    </button>
                  )}

                  {isExpired && (
                    <button
                      onClick={() => handleConsentChange(category.type, true)}
                      disabled={isLoading}
                      className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Renew Consent
                    </button>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Consent History */}
      <div className="bg-gray-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Consent History</h3>
        {consentData.consents.length > 0 ? (
          <div className="space-y-2">
            {consentData.consents
              .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
              .map((consent, index) => (
                <div key={index} className="flex items-center justify-between py-2 px-3 bg-white rounded border border-gray-200">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${
                      consent.granted ? 'bg-green-600' : 'bg-red-600'
                    }`} />
                    <span className="font-medium text-gray-900 capitalize">
                      {consent.type.replace('_', ' ')}
                    </span>
                    <span className="text-sm text-gray-600">
                      {consent.granted ? 'Granted' : 'Revoked'}
                    </span>
                  </div>
                  <span className="text-sm text-gray-500">
                    {formatDate(consent.timestamp)}
                  </span>
                </div>
              ))}
          </div>
        ) : (
          <p className="text-gray-600">No consent history available</p>
        )}
      </div>

      {/* Legal Information */}
      <div className="bg-gray-50 rounded-lg p-6">
        <div className="flex items-start gap-3">
          <FileText className="w-6 h-6 text-gray-600 mt-1" />
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Your Rights</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <p>• <strong>Right to Access:</strong> Request a copy of your personal data</p>
              <p>• <strong>Right to Rectification:</strong> Correct inaccurate personal data</p>
              <p>• <strong>Right to Erasure:</strong> Request deletion of your personal data</p>
              <p>• <strong>Right to Portability:</strong> Transfer your data to another service</p>
              <p>• <strong>Right to Object:</strong> Object to processing of your personal data</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
