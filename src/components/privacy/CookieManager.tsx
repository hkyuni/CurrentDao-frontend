'use client'

import { useState } from 'react'
import { Cookie, Eye, EyeOff, Settings, Info, Check, X, AlertTriangle } from 'lucide-react'

interface CookieManagerProps {
  settings: {
    essential: boolean
    functional: boolean
    analytics: boolean
    marketing: boolean
  }
  onUpdateSettings: (cookies: typeof settings) => void
  isLoading: boolean
}

export function CookieManager({ settings, onUpdateSettings, isLoading }: CookieManagerProps) {
  const [showDetails, setShowDetails] = useState<string | null>(null)
  const [showAdvanced, setShowAdvanced] = useState(false)

  const cookieCategories = [
    {
      key: 'essential',
      title: 'Essential Cookies',
      description: 'Required for the website to function properly',
      required: true,
      alwaysEnabled: true,
      cookies: [
        { name: 'session_id', purpose: 'Maintains user session', duration: 'Session' },
        { name: 'csrf_token', purpose: 'Security protection', duration: 'Session' },
        { name: 'auth_token', purpose: 'User authentication', duration: '30 days' },
      ],
      details: [
        'Enable basic functions like page navigation',
        'Access secure areas of the website',
        'Maintain user preferences during session',
        'Cannot be disabled as they are essential',
      ],
    },
    {
      key: 'functional',
      title: 'Functional Cookies',
      description: 'Enhance functionality and personalize experience',
      required: false,
      alwaysEnabled: false,
      cookies: [
        { name: 'preferences', purpose: 'Remember user settings', duration: '1 year' },
        { name: 'language', purpose: 'Store language preference', duration: '1 year' },
        { name: 'theme', purpose: 'Remember visual theme', duration: '1 year' },
      ],
      details: [
        'Remember your preferences and settings',
        'Provide personalized content',
        'Enable advanced features',
        'Improve user experience',
      ],
    },
    {
      key: 'analytics',
      title: 'Analytics Cookies',
      description: 'Help us understand how visitors use our website',
      required: false,
      alwaysEnabled: false,
      cookies: [
        { name: '_ga', purpose: 'Google Analytics', duration: '2 years' },
        { name: '_gid', purpose: 'Google Analytics', duration: '24 hours' },
        { name: 'user_behavior', purpose: 'Usage tracking', duration: '30 days' },
      ],
      details: [
        'Collect anonymous usage statistics',
        'Help improve website performance',
        'Identify popular content and features',
        'Track errors and technical issues',
      ],
    },
    {
      key: 'marketing',
      title: 'Marketing Cookies',
      description: 'Used to deliver advertisements relevant to you',
      required: false,
      alwaysEnabled: false,
      cookies: [
        { name: 'advertising_id', purpose: 'Ad personalization', duration: '90 days' },
        { name: 'retargeting', purpose: 'Ad retargeting', duration: '30 days' },
        { name: 'conversion', purpose: 'Conversion tracking', duration: '30 days' },
      ],
      details: [
        'Personalize advertisements',
        'Track marketing campaign effectiveness',
        'Limit how often you see ads',
        'Measure ad performance',
      ],
    },
  ]

  const handleCookieChange = (key: string, enabled: boolean) => {
    const category = cookieCategories.find(cat => cat.key === key)
    if (category?.alwaysEnabled) return

    onUpdateSettings({
      ...settings,
      [key]: enabled,
    })
  }

  const handleAcceptAll = () => {
    onUpdateSettings({
      essential: true,
      functional: true,
      analytics: true,
      marketing: true,
    })
  }

  const handleAcceptEssential = () => {
    onUpdateSettings({
      essential: true,
      functional: false,
      analytics: false,
      marketing: false,
    })
  }

  const handleRejectAll = () => {
    onUpdateSettings({
      essential: true,
      functional: false,
      analytics: false,
      marketing: false,
    })
  }

  const getCookieCount = (key: string) => {
    const category = cookieCategories.find(cat => cat.key === key)
    return category?.cookies.length || 0
  }

  const getEnabledCount = () => {
    return Object.values(settings).filter(Boolean).length
  }

  return (
    <div className="space-y-6">
      {/* Cookie Overview */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-start gap-3">
          <Cookie className="w-6 h-6 text-blue-600 mt-1" />
          <div>
            <h2 className="text-lg font-semibold text-blue-900">Cookie Management</h2>
            <p className="text-blue-800 mt-1">
              Control which cookies are used on our platform. Essential cookies cannot be disabled 
              as they are required for basic functionality.
            </p>
            <div className="mt-2 text-sm text-blue-700">
              Currently enabled: {getEnabledCount()} of {cookieCategories.length} categories
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={handleAcceptAll}
            disabled={isLoading}
            className="px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Accept All
          </button>
          <button
            onClick={handleAcceptEssential}
            disabled={isLoading}
            className="px-4 py-3 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Accept Essential Only
          </button>
          <button
            onClick={handleRejectAll}
            disabled={isLoading}
            className="px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Reject All Non-Essential
          </button>
        </div>
      </div>

      {/* Cookie Categories */}
      <div className="space-y-4">
        {cookieCategories.map((category) => {
          const isEnabled = settings[category.key as keyof typeof settings]
          const isRequired = category.required || category.alwaysEnabled

          return (
            <div
              key={category.key}
              className={`border rounded-lg p-6 transition-colors ${
                isEnabled ? 'border-green-300 bg-green-50' : 'border-gray-200 bg-white'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {category.title}
                    </h3>
                    {isRequired && (
                      <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded">
                        Required
                      </span>
                    )}
                    {isEnabled && !isRequired && (
                      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded">
                        Enabled
                      </span>
                    )}
                  </div>
                  <p className="text-gray-600 mb-2">{category.description}</p>
                  <p className="text-sm text-gray-500">
                    {getCookieCount(category.key)} cookies • Duration varies by cookie
                  </p>

                  {showDetails === category.key && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <h4 className="font-medium text-gray-900 mb-3">What these cookies do:</h4>
                      <ul className="space-y-1 mb-4">
                        {category.details.map((detail, index) => (
                          <li key={index} className="flex items-start gap-2 text-sm text-gray-600">
                            <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                            {detail}
                          </li>
                        ))}
                      </ul>

                      <h4 className="font-medium text-gray-900 mb-3">Specific cookies:</h4>
                      <div className="space-y-2">
                        {category.cookies.map((cookie, index) => (
                          <div key={index} className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded text-sm">
                            <div className="flex items-center gap-2">
                              <Cookie className="w-4 h-4 text-gray-600" />
                              <span className="font-medium text-gray-900">{cookie.name}</span>
                            </div>
                            <div className="text-right">
                              <div className="text-gray-600">{cookie.purpose}</div>
                              <div className="text-xs text-gray-500">{cookie.duration}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 ml-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    isEnabled ? 'bg-green-100' : 'bg-gray-100'
                  }`}>
                    {isEnabled ? (
                      <Eye className="w-5 h-5 text-green-600" />
                    ) : (
                      <EyeOff className="w-5 h-5 text-gray-600" />
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
                <button
                  onClick={() => setShowDetails(showDetails === category.key ? null : category.key)}
                  className="text-sm text-blue-600 hover:text-blue-800 transition-colors"
                >
                  {showDetails === category.key ? 'Hide Details' : 'Show Details'}
                </button>

                {!isRequired && (
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isEnabled}
                      onChange={(e) => handleCookieChange(category.key, e.target.checked)}
                      disabled={isLoading}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-gray-900">
                      {isEnabled ? 'Enabled' : 'Disabled'}
                    </span>
                  </label>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Advanced Settings */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Advanced Settings</h3>
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="text-sm text-blue-600 hover:text-blue-800 transition-colors"
          >
            {showAdvanced ? 'Hide' : 'Show'} Advanced
          </button>
        </div>

        {showAdvanced && (
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">Cookie Policy</h4>
              <p className="text-sm text-gray-600 mb-3">
                Our cookie policy explains how we use cookies and your choices regarding them.
              </p>
              <button className="text-sm text-blue-600 hover:text-blue-800 transition-colors">
                View Full Cookie Policy
              </button>
            </div>

            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">Third-Party Cookies</h4>
              <p className="text-sm text-gray-600 mb-3">
                Some cookies are set by third-party services we use for analytics and marketing.
              </p>
              <button className="text-sm text-blue-600 hover:text-blue-800 transition-colors">
                View Third-Party Providers
              </button>
            </div>

            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">Cookie Consent History</h4>
              <p className="text-sm text-gray-600">
                Last updated: {new Date().toLocaleDateString()} • 
                Consent recorded and stored securely
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Information Section */}
      <div className="bg-gray-50 rounded-lg p-6">
        <div className="flex items-start gap-3">
          <Info className="w-6 h-6 text-gray-600 mt-1" />
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">About Cookies</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <p>
                Cookies are small text files stored on your device that help us provide better services 
                and improve your experience.
              </p>
              <div className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
                <p>You can change your cookie preferences at any time.</p>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
                <p>Disabling certain cookies may affect website functionality.</p>
              </div>
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-yellow-600 mt-0.5" />
                <p>Essential cookies cannot be disabled as they are required for basic operation.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
