import { useState } from 'react'
import { Link } from 'react-router-dom'
import { encryptStegastamp, encryptCoverless } from '../utils/api'

function ImageEncrypt() {
  const [activeMethod, setActiveMethod] = useState('stegastamp')
  
  const [coverImage, setCoverImage] = useState(null)
  const [coverImagePreview, setCoverImagePreview] = useState(null)
  const [secretText, setSecretText] = useState('')
  const [key, setKey] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [resultPreview, setResultPreview] = useState(null)
  const [metrics, setMetrics] = useState(null)
  const [stats, setStats] = useState({
    totalAttempts: 0,
    successCount: 0,
    failureCount: 0,
    totalResponseTime: 0,
    responseTimes: []
  })

  const handleCoverImageDrop = (e) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file && file.type.startsWith('image/')) {
      setCoverImage(file)
      setCoverImagePreview(URL.createObjectURL(file))
    }
  }

  const handleCoverImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setCoverImage(file)
      setCoverImagePreview(URL.createObjectURL(file))
    }
  }

  const handleEncrypt = async () => {
    setError(null)
    setResult(null)
    setResultPreview(null)
    setMetrics(null)

    if (!key || key.length < 4) {
      setError('Encryption key must be at least 4 characters')
      return
    }

    if (!secretText) {
      setError('Please enter secret text')
      return
    }

    if (activeMethod === 'stegastamp' && !coverImage) {
      setError('Please upload a cover image for StegaStamp method')
      return
    }

    setLoading(true)
    const startTime = performance.now()

    try {
      let blob
      if (activeMethod === 'stegastamp') {
        blob = await encryptStegastamp(coverImage, secretText, key)
      } else {
        blob = await encryptCoverless(secretText, key)
      }

      setResult(blob)
      const url = URL.createObjectURL(blob)
      setResultPreview(url)
      
      const endTime = performance.now()
      const responseTime = endTime - startTime
      setMetrics({
        totalTime: responseTime.toFixed(2),
        secretSize: secretText.length,
        coverImageSize: coverImage ? (coverImage.size / 1024).toFixed(2) : 'N/A',
        resultImageSize: (blob.size / 1024).toFixed(2),
        method: activeMethod
      })
      
      setStats(prev => ({
        totalAttempts: prev.totalAttempts + 1,
        successCount: prev.successCount + 1,
        failureCount: prev.failureCount,
        totalResponseTime: prev.totalResponseTime + responseTime,
        responseTimes: [...prev.responseTimes, responseTime]
      }))
    } catch (err) {
      setError(err.response?.data?.error || 'Encryption failed. Please try again.')
      setStats(prev => ({
        totalAttempts: prev.totalAttempts + 1,
        successCount: prev.successCount,
        failureCount: prev.failureCount + 1,
        totalResponseTime: prev.totalResponseTime,
        responseTimes: prev.responseTimes
      }))
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = () => {
    if (result) {
      const url = URL.createObjectURL(result)
      const a = document.createElement('a')
      a.href = url
      a.download = activeMethod === 'stegastamp' ? 'stego_image.png' : 'coverless_image.png'
      a.click()
    }
  }

  const resetForm = () => {
    setCoverImage(null)
    setCoverImagePreview(null)
    setSecretText('')
    setKey('')
    setResult(null)
    setResultPreview(null)
    setError(null)
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
          Image Encryption
        </h1>
        <Link to="/encrypt" className="text-blue-600 hover:text-blue-700 dark:text-blue-400">
          ← Back to Methods
        </Link>
      </div>

      {stats.totalAttempts > 0 && (
        <div className="bg-blue-50 dark:bg-blue-900 border border-blue-300 dark:border-blue-700 rounded-lg p-4 mb-8">
          <h3 className="font-semibold text-blue-900 dark:text-blue-200 mb-2">📊 Session Stats</h3>
          <div className="grid grid-cols-3 gap-2 text-sm text-blue-800 dark:text-blue-300">
            <div>Attempts: <span className="font-bold">{stats.totalAttempts}</span></div>
            <div>Success: <span className="font-bold text-green-600">{stats.successCount}</span></div>
            <div>Errors: <span className="font-bold text-red-600">{stats.failureCount}</span></div>
            <div>Error Rate: <span className="font-bold">{((stats.failureCount / stats.totalAttempts) * 100).toFixed(1)}%</span></div>
            <div>Success Rate: <span className="font-bold text-green-600">{((stats.successCount / stats.totalAttempts) * 100).toFixed(1)}%</span></div>
            <div>Avg Time: <span className="font-bold">{(stats.totalResponseTime / stats.totalAttempts).toFixed(0)}ms</span></div>
          </div>
        </div>
      )}

      <div className="flex gap-4 mb-8 justify-center">
        <button
          onClick={() => { setActiveMethod('stegastamp'); resetForm(); }}
          className={`px-6 py-3 rounded-lg font-semibold transition ${
            activeMethod === 'stegastamp'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
          }`}
        >
          StegaStamp Method
        </button>
        <button
          onClick={() => { setActiveMethod('coverless'); resetForm(); }}
          className={`px-6 py-3 rounded-lg font-semibold transition ${
            activeMethod === 'coverless'
              ? 'bg-purple-600 text-white'
              : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
          }`}
        >
          Coverless Method
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
        {activeMethod === 'stegastamp' ? (
          <div>
            <h3 className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-4">
              StegaStamp Encryption (LSB Method)
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Hide secret data inside a cover image using Least Significant Bit encoding
            </p>

            <div
              className="border-4 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-8 mb-6 text-center hover:border-blue-500 transition"
              onDrop={handleCoverImageDrop}
              onDragOver={(e) => e.preventDefault()}
            >
              {coverImagePreview ? (
                <div>
                  <img src={coverImagePreview} alt="Cover" className="max-h-64 mx-auto mb-4 rounded" />
                  <button
                    onClick={() => { setCoverImage(null); setCoverImagePreview(null); }}
                    className="text-red-600 hover:text-red-700"
                  >
                    Remove Image
                  </button>
                </div>
              ) : (
                <div>
                  <svg
                    className="w-16 h-16 mx-auto mb-4 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                    />
                  </svg>
                  <p className="text-gray-600 dark:text-gray-400 mb-2">
                    Drag and drop cover image here, or
                  </p>
                  <label className="cursor-pointer text-blue-600 hover:text-blue-700">
                    browse files
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCoverImageChange}
                      className="hidden"
                    />
                  </label>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div>
            <h3 className="text-2xl font-bold text-purple-600 dark:text-purple-400 mb-4">
              Coverless Encryption (Image Synthesis)
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Generate a synthetic image that encodes your secret data
            </p>
          </div>
        )}

        <div className="mb-6">
          <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2">
            Secret Text
          </label>
          <textarea
            value={secretText}
            onChange={(e) => setSecretText(e.target.value)}
            placeholder="Enter your secret message here..."
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            rows="4"
          />
          <p className="text-sm text-gray-500 mt-1">
            {activeMethod === 'stegastamp' ? 'Max size depends on cover image' : 'Max 1000 characters'}
          </p>
        </div>

        <div className="mb-6">
          <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2">
            Encryption Key (Mandatory)
          </label>
          <input
            type="password"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="Enter a strong encryption key (min 4 characters)"
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {error && (
          <div className="bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-200 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        <button
          onClick={handleEncrypt}
          disabled={loading}
          className={`w-full py-4 rounded-lg font-bold text-white transition ${
            loading
              ? 'bg-gray-400 cursor-not-allowed'
              : activeMethod === 'stegastamp'
              ? 'bg-blue-600 hover:bg-blue-700'
              : 'bg-purple-600 hover:bg-purple-700'
          }`}
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Encrypting...
            </span>
          ) : (
            'Encrypt'
          )}
        </button>

        {resultPreview && (
          <div className="mt-8 border-t border-gray-200 dark:border-gray-700 pt-8">
            <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Result
            </h4>
            <img src={resultPreview} alt="Result" className="max-h-96 mx-auto mb-4 rounded shadow-lg" />
            <button
              onClick={handleDownload}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg transition"
            >
              Download Image
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default ImageEncrypt
