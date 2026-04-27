'use client'

import { useState } from 'react'
import { Download, FileText, Database, User, Activity, ShoppingCart, CheckCircle, AlertCircle, Loader } from 'lucide-react'

interface DataExportProps {
  onExportData: (format: 'json' | 'csv' | 'pdf') => Promise<void>
  isLoading: boolean
}

export function DataExport({ onExportData, isLoading }: DataExportProps) {
  const [selectedFormat, setSelectedFormat] = useState<'json' | 'csv' | 'pdf'>('json')
  const [exportOptions, setExportOptions] = useState({
    includeProfile: true,
    includeTransactions: true,
    includeAnalytics: false,
    includePreferences: true,
    includeActivity: false,
  })
  const [exportHistory, setExportHistory] = useState<Array<{
    id: string
    format: string
    date: string
    status: 'completed' | 'processing' | 'failed'
    size?: string
  }>>([])

  const dataCategories = [
    {
      key: 'includeProfile',
      title: 'Profile Information',
      description: 'Personal details, account settings, and preferences',
      icon: User,
      required: true,
    },
    {
      key: 'includeTransactions',
      title: 'Transaction History',
      description: 'All energy trades, purchases, and financial records',
      icon: ShoppingCart,
      required: false,
    },
    {
      key: 'includeAnalytics',
      title: 'Analytics Data',
      description: 'Usage statistics, behavior patterns, and insights',
      icon: Activity,
      required: false,
    },
    {
      key: 'includePreferences',
      title: 'User Preferences',
      description: 'Settings, customizations, and saved configurations',
      icon: Database,
      required: false,
    },
    {
      key: 'includeActivity',
      title: 'Activity Log',
      description: 'Login history, actions taken, and system interactions',
      icon: FileText,
      required: false,
    },
  ]

  const formatOptions = [
    {
      value: 'json' as const,
      label: 'JSON',
      description: 'Machine-readable format, ideal for developers',
      extension: '.json',
      icon: Database,
    },
    {
      value: 'csv' as const,
      label: 'CSV',
      description: 'Spreadsheet-compatible format for data analysis',
      extension: '.csv',
      icon: FileText,
    },
    {
      value: 'pdf' as const,
      label: 'PDF',
      description: 'Human-readable format for documentation',
      extension: '.pdf',
      icon: FileText,
    },
  ]

  const handleExport = async () => {
    try {
      const exportId = `export_${Date.now()}`
      
      setExportHistory(prev => [
        {
          id: exportId,
          format: selectedFormat.toUpperCase(),
          date: new Date().toISOString(),
          status: 'processing',
        },
        ...prev,
      ])

      await onExportData(selectedFormat)

      setExportHistory(prev => 
        prev.map(item => 
          item.id === exportId 
            ? { ...item, status: 'completed', size: '~2.5 MB' }
            : item
        )
      )
    } catch (error) {
      console.error('Export failed:', error)
      setExportHistory(prev => 
        prev.map(item => 
          item.id === exportId 
            ? { ...item, status: 'failed' }
            : item
        )
      )
    }
  }

  const handleOptionChange = (key: string, value: boolean) => {
    setExportOptions(prev => ({ ...prev, [key]: value }))
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case 'processing':
        return <Loader className="w-4 h-4 text-blue-600 animate-spin" />
      case 'failed':
        return <AlertCircle className="w-4 h-4 text-red-600" />
      default:
        return null
    }
  }

  return (
    <div className="space-y-6">
      {/* Export Overview */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-start gap-3">
          <Download className="w-6 h-6 text-blue-600 mt-1" />
          <div>
            <h2 className="text-lg font-semibold text-blue-900">Data Portability</h2>
            <p className="text-blue-800 mt-1">
              Download your personal data in various formats. This is your right under GDPR 
              and helps you maintain control over your information.
            </p>
          </div>
        </div>
      </div>

      {/* Format Selection */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Export Format</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {formatOptions.map((format) => (
            <button
              key={format.value}
              onClick={() => setSelectedFormat(format.value)}
              className={`p-4 border rounded-lg transition-colors ${
                selectedFormat === format.value
                  ? 'border-blue-600 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-3 mb-2">
                <format.icon className="w-5 h-5 text-gray-600" />
                <span className="font-medium text-gray-900">{format.label}</span>
              </div>
              <p className="text-sm text-gray-600 text-left">{format.description}</p>
              <p className="text-xs text-gray-500 mt-1">File: user-data-export{format.extension}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Data Categories */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Data to Export</h3>
        <div className="space-y-4">
          {dataCategories.map((category) => (
            <div key={category.key} className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg">
              <input
                type="checkbox"
                id={category.key}
                checked={exportOptions[category.key as keyof typeof exportOptions]}
                onChange={(e) => handleOptionChange(category.key, e.target.checked)}
                disabled={category.required}
                className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <div className="flex-1">
                <label htmlFor={category.key} className="flex items-center gap-2 font-medium text-gray-900">
                  <category.icon className="w-4 h-4 text-gray-600" />
                  {category.title}
                  {category.required && (
                    <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs font-medium rounded">
                      Required
                    </span>
                  )}
                </label>
                <p className="text-sm text-gray-600 mt-1">{category.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Export Summary */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Export Summary</h3>
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-600">Format:</span>
            <span className="font-medium text-gray-900">{selectedFormat.toUpperCase()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Data Categories:</span>
            <span className="font-medium text-gray-900">
              {Object.values(exportOptions).filter(Boolean).length} of {dataCategories.length}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Estimated Size:</span>
            <span className="font-medium text-gray-900">~2.5 MB</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Encryption:</span>
            <span className="font-medium text-gray-900">AES-256</span>
          </div>
        </div>
      </div>

      {/* Export Actions */}
      <div className="flex gap-4">
        <button
          onClick={handleExport}
          disabled={isLoading || Object.values(exportOptions).filter(Boolean).length === 0}
          className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <Loader className="w-5 h-5 animate-spin" />
              Processing Export...
            </>
          ) : (
            <>
              <Download className="w-5 h-5" />
              Export Data
            </>
          )}
        </button>
      </div>

      {/* Export History */}
      {exportHistory.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Export History</h3>
          <div className="space-y-2">
            {exportHistory.map((exportItem) => (
              <div key={exportItem.id} className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded">
                <div className="flex items-center gap-3">
                  {getStatusIcon(exportItem.status)}
                  <div>
                    <span className="font-medium text-gray-900">
                      {exportItem.format} Export
                    </span>
                    {exportItem.size && (
                      <span className="text-sm text-gray-600 ml-2">({exportItem.size})</span>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-600">{formatDate(exportItem.date)}</div>
                  <div className={`text-xs font-medium ${
                    exportItem.status === 'completed' ? 'text-green-600' :
                    exportItem.status === 'processing' ? 'text-blue-600' :
                    'text-red-600'
                  }`}>
                    {exportItem.status.charAt(0).toUpperCase() + exportItem.status.slice(1)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Legal Information */}
      <div className="bg-gray-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Important Information</h3>
        <div className="space-y-3 text-sm text-gray-600">
          <div className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
            <p>Your data is encrypted using AES-256 before export to ensure security.</p>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
            <p>Exports contain all data you have consented to share with us.</p>
          </div>
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-yellow-600 mt-0.5" />
            <p>Large exports may take several minutes to process.</p>
          </div>
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-yellow-600 mt-0.5" />
            <p>Export files are available for download for 7 days.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
