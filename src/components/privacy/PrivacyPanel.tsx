'use client'

import { useState } from 'react'
import { Shield, Lock, Download, Trash2, Eye, Settings, Check, X, AlertTriangle } from 'lucide-react'
import { usePrivacyControls } from '../../hooks/usePrivacyControls'
import { ConsentManager } from './ConsentManager'
import { DataExport } from './DataExport'
import { CookieManager } from './CookieManager'

export function PrivacyPanel() {
  const {
    settings,
    consentData,
    isLoading,
    error,
    updateSettings,
    grantConsent,
    revokeConsent,
    exportData,
    deleteAccount,
    encryptData,
    decryptData,
    isConsentValid,
  } = usePrivacyControls()

  const [activeTab, setActiveTab] = useState<'overview' | 'consent' | 'export' | 'cookies'>('overview')
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false)

  const handleSettingChange = async (settingPath: string, value: any) => {
    const updatedSettings = { ...settings }
    const keys = settingPath.split('.')
    let current = updatedSettings
    
    for (let i = 0; i < keys.length - 1; i++) {
      current = current[keys[i] as keyof typeof current]
    }
    
    current[keys[keys.length - 1] as keyof typeof current] = value
    await updateSettings(updatedSettings)
  }

  const handleDataRetentionChange = async (dataType: string, days: number) => {
    const updatedSettings = {
      ...settings,
      dataRetention: {
        ...settings.dataRetention,
        [dataType]: days,
      },
    }
    await updateSettings(updatedSettings)
  }

  const handleDeleteAccount = async () => {
    try {
      await deleteAccount()
    } catch (error) {
      console.error('Failed to delete account:', error)
    }
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <div className="flex items-center gap-2 text-red-800">
          <AlertTriangle className="w-5 h-5" />
          <span className="font-medium">Error</span>
        </div>
        <p className="text-red-700 mt-1">{error}</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-lg border border-gray-200">
      {/* Header */}
      <div className="border-b border-gray-200 p-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Privacy & Data Protection</h1>
            <p className="text-gray-600">Manage your privacy settings and data preferences</p>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8 px-6">
          {[
            { id: 'overview', label: 'Overview', icon: Settings },
            { id: 'consent', label: 'Consent Management', icon: Check },
            { id: 'export', label: 'Data Export', icon: Download },
            { id: 'cookies', label: 'Cookie Settings', icon: Eye },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as any)}
              className={`flex items-center gap-2 py-4 px-1 border-b-2 transition-colors ${
                activeTab === id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <div className="p-6">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Data Collection Settings */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Data Collection</h2>
              <div className="space-y-4">
                {[
                  { key: 'dataCollection', label: 'Allow data collection', description: 'Enable collection of usage data for service improvement' },
                  { key: 'analytics', label: 'Analytics tracking', description: 'Help us improve our services with anonymous usage analytics' },
                  { key: 'marketing', label: 'Marketing communications', description: 'Receive updates about new features and promotions' },
                  { key: 'thirdPartySharing', label: 'Third-party data sharing', description: 'Share data with trusted partners for enhanced services' },
                ].map(({ key, label, description }) => (
                  <div key={key} className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={settings[key as keyof typeof settings] as boolean}
                      onChange={(e) => handleSettingChange(key, e.target.checked)}
                      disabled={isLoading}
                      className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <div className="flex-1">
                      <label className="font-medium text-gray-900">{label}</label>
                      <p className="text-sm text-gray-600">{description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Encryption Settings */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Security & Encryption</h2>
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={settings.encryptionEnabled}
                  onChange={(e) => handleSettingChange('encryptionEnabled', e.target.checked)}
                  disabled={isLoading}
                  className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <div className="flex-1">
                  <label className="font-medium text-gray-900 flex items-center gap-2">
                    <Lock className="w-4 h-4" />
                    End-to-end encryption
                  </label>
                  <p className="text-sm text-gray-600">Encrypt all sensitive data using AES-256 encryption</p>
                </div>
              </div>
            </div>

            {/* Data Retention Settings */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Data Retention</h2>
              <div className="space-y-4">
                {[
                  { key: 'profileData', label: 'Profile Data', min: 30, max: 2555, unit: 'days' },
                  { key: 'transactionData', label: 'Transaction Data', min: 365, max: 2555, unit: 'days' },
                  { key: 'analyticsData', label: 'Analytics Data', min: 30, max: 730, unit: 'days' },
                ].map(({ key, label, min, max, unit }) => (
                  <div key={key} className="flex items-center justify-between">
                    <div>
                      <label className="font-medium text-gray-900">{label}</label>
                      <p className="text-sm text-gray-600">Keep data for {settings.dataRetention[key as keyof typeof settings.dataRetention]} {unit}</p>
                    </div>
                    <input
                      type="range"
                      min={min}
                      max={max}
                      value={settings.dataRetention[key as keyof typeof settings.dataRetention]}
                      onChange={(e) => handleDataRetentionChange(key, parseInt(e.target.value))}
                      disabled={isLoading}
                      className="w-32"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Right to be Forgotten */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Right to be Forgotten</h2>
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={settings.rightToBeForgotten}
                  onChange={(e) => handleSettingChange('rightToBeForgotten', e.target.checked)}
                  disabled={isLoading}
                  className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <div className="flex-1">
                  <label className="font-medium text-gray-900 flex items-center gap-2">
                    <Trash2 className="w-4 h-4" />
                    Enable account deletion
                  </label>
                  <p className="text-sm text-gray-600">Allow permanent deletion of all your data and account</p>
                </div>
              </div>
              {settings.rightToBeForgotten && (
                <button
                  onClick={() => setShowDeleteConfirmation(true)}
                  className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Delete My Account
                </button>
              )}
            </div>
          </div>
        )}

        {activeTab === 'consent' && (
          <ConsentManager
            consentData={consentData}
            onGrantConsent={grantConsent}
            onRevokeConsent={revokeConsent}
            isConsentValid={isConsentValid}
            isLoading={isLoading}
          />
        )}

        {activeTab === 'export' && (
          <DataExport
            onExportData={exportData}
            isLoading={isLoading}
          />
        )}

        {activeTab === 'cookies' && (
          <CookieManager
            settings={settings.cookies}
            onUpdateSettings={(cookies) => handleSettingChange('cookies', cookies)}
            isLoading={isLoading}
          />
        )}
      </div>

      {/* Delete Account Confirmation Modal */}
      {showDeleteConfirmation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="w-6 h-6 text-red-600" />
              <h3 className="text-lg font-semibold text-gray-900">Delete Account</h3>
            </div>
            <p className="text-gray-600 mb-6">
              This action cannot be undone. All your data will be permanently deleted within 30 days as per GDPR requirements.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleDeleteAccount}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete Account
              </button>
              <button
                onClick={() => setShowDeleteConfirmation(false)}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
