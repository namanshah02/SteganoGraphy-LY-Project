import { useState } from 'react'
import { Link } from 'react-router-dom'
import { encryptText, encryptTextLLM } from '../utils/api'

function TextEncrypt() {
  const [secretText, setSecretText] = useState('')
  const [carrierText, setCarrierText] = useState('')
  const [key, setKey] = useState('')
  const [method, setMethod] = useState('zero-width')
  const [category, setCategory] = useState('Travel')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [metrics, setMetrics] = useState(null)
  const [stats, setStats] = useState({
    totalAttempts: 0,
    successCount: 0,
    failureCount: 0,
    totalResponseTime: 0,
    responseTimes: []
  })

  const handleEncrypt = async () => {
    setError(null)
    setResult(null)
    setMetrics(null)

    if (!key || key.length < 4) {
      setError('Encryption key must be at least 4 characters')
      return
    }

    if (!secretText) {
      setError('Please enter secret text')
      return
    }

    if (method === 'zero-width' && !carrierText) {
      setError('Please enter carrier text for zero-width method')
      return
    }

    setLoading(true)
    const startTime = performance.now()

    try {
      if (method === 'llm') {
        const response = await encryptTextLLM(secretText, key, category)
        setResult(response)
        const endTime = performance.now()
        const responseTime = endTime - startTime
        setMetrics({
          totalTime: responseTime.toFixed(2),
          secretSize: secretText.length,
          stegoSize: response.stego_text?.length || 0,
          overhead: ((response.stego_text?.length || 0) - secretText.length)
        })
        
        setStats(prev => ({
          totalAttempts: prev.totalAttempts + 1,
          successCount: prev.successCount + 1,
          failureCount: prev.failureCount,
          totalResponseTime: prev.totalResponseTime + responseTime,
          responseTimes: [...prev.responseTimes, responseTime]
        }))
      } else {
        const response = await encryptText(secretText, carrierText, key)
        setResult(response)
        const endTime = performance.now()
        const responseTime = endTime - startTime
        setMetrics({
          totalTime: responseTime.toFixed(2),
          secretSize: secretText.length,
          carrierSize: carrierText.length,
          stegoSize: response.stego_text?.length || 0,
          overhead: ((response.stego_text?.length || 0) - (carrierText.length))
        })
        
        setStats(prev => ({
          totalAttempts: prev.totalAttempts + 1,
          successCount: prev.successCount + 1,
          failureCount: prev.failureCount,
          totalResponseTime: prev.totalResponseTime + responseTime,
          responseTimes: [...prev.responseTimes, responseTime]
        }))
      }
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

  const copyToClipboard = () => {
    if (result?.stego_text) {
      navigator.clipboard.writeText(result.stego_text)
      alert('Stego text copied to clipboard!')
    }
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
          Text Encryption
        </h1>
        <Link to="/encrypt" className="text-blue-600 hover:text-blue-700 dark:text-blue-400">
          ← Back to Methods
        </Link>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
        <h3 className="text-2xl font-bold text-green-600 dark:text-green-400 mb-4">
          Text Steganography
        </h3>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Choose your encryption method and hide your secret securely
        </p>

        <div className="mb-6">
          <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2">
            Encryption Method
          </label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                value="zero-width"
                checked={method === 'zero-width'}
                onChange={(e) => setMethod(e.target.value)}
                className="w-4 h-4"
              />
              <span className="text-gray-700 dark:text-gray-300">Zero-Width Characters</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                value="llm"
                checked={method === 'llm'}
                onChange={(e) => setMethod(e.target.value)}
                className="w-4 h-4"
              />
              <span className="text-gray-700 dark:text-gray-300">AI-Generated Cover Text</span>
            </label>
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2">
            Secret Message
          </label>
          <textarea
            value={secretText}
            onChange={(e) => setSecretText(e.target.value)}
            placeholder="Enter your secret message here..."
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
            rows="3"
          />
          <p className="text-sm text-gray-500 mt-1">
            {secretText.length} characters
          </p>
        </div>

        {method === 'zero-width' && (
          <div className="mb-6">
            <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2">
              Carrier Text
            </label>
            <textarea
              value={carrierText}
              onChange={(e) => setCarrierText(e.target.value)}
              placeholder="Enter carrier text (the visible cover message)..."
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
              rows="4"
            />
            <p className="text-sm text-gray-500 mt-1">
              This text will be visible. Your secret will be hidden inside it.
            </p>
          </div>
        )}

        {method === 'llm' && (
          <div className="mb-6">
            <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2">
              Cover Story Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="Travel">Travel Adventure</option>
              <option value="Educational">Educational Science Fact</option>
              <option value="Moral">Moral Fable</option>
              <option value="Historical">Historical Account</option>
            </select>
            <p className="text-sm text-gray-500 mt-1">
              The AI will generate a natural-sounding story in this category
            </p>
          </div>
        )}

        <div className="mb-6">
          <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2">
            Encryption Key (Mandatory)
          </label>
          <input
            type="password"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="Enter a strong encryption key (min 4 characters)"
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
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
              : 'bg-green-600 hover:bg-green-700'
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
            'Encrypt & Hide'
          )}
        </button>

        {result && method === 'zero-width' && (
          <div className="mt-8 border-t border-gray-200 dark:border-gray-700 pt-8">
            <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Stego Text Result
            </h4>
            <div className="bg-green-50 dark:bg-green-900 border border-green-300 dark:border-green-700 rounded-lg p-6 mb-4">
              <p className="text-gray-900 dark:text-white whitespace-pre-wrap break-words">
                {result.stego_text}
              </p>
            </div>
            <div className="flex gap-2 text-sm text-gray-600 dark:text-gray-400 mb-4">
              <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full">
                Original: {result.carrier_length} chars
              </span>
              <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full">
                Stego: {result.stego_length} chars
              </span>
              <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-full">
                Hidden: {result.stego_length - result.carrier_length} chars
              </span>
            </div>
            {metrics && (
              <div className="bg-purple-50 dark:bg-purple-900 border border-purple-300 dark:border-purple-700 rounded-lg p-4 mb-4">
                <h5 className="font-semibold text-purple-900 dark:text-purple-200 mb-2">⚡ Performance Metrics</h5>
                <div className="grid grid-cols-2 gap-2 text-sm text-purple-800 dark:text-purple-300">
                  <div>⏱️ Total Time: <span className="font-mono font-bold">{metrics.totalTime}ms</span></div>
                  <div>📝 Secret Size: <span className="font-mono font-bold">{metrics.secretSize} chars</span></div>
                  <div>📊 Size Overhead: <span className="font-mono font-bold">{metrics.overhead} chars</span></div>
                  <div>📈 Efficiency: <span className="font-mono font-bold">{((metrics.overhead / metrics.secretSize) * 100).toFixed(1)}%</span></div>
                </div>
              </div>
            )}
            <button
              onClick={copyToClipboard}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition"
            >
              Copy Stego Text to Clipboard
            </button>
            <p className="text-sm text-gray-500 mt-2 text-center">
              The hidden data is invisible but will be copied along with the visible text
            </p>
          </div>
        )}

        {result && method === 'llm' && (
          <div className="mt-8 border-t border-gray-200 dark:border-gray-700 pt-8">
            <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              AI-Generated Cover Text with Hidden Secret
            </h4>
            <div className="bg-yellow-50 dark:bg-yellow-900 border border-yellow-300 dark:border-yellow-700 rounded-lg p-6 mb-4">
              <p className="text-gray-900 dark:text-white whitespace-pre-wrap break-words italic">
                {result.stego_text}
              </p>
            </div>
            {metrics && (
              <div className="bg-purple-50 dark:bg-purple-900 border border-purple-300 dark:border-purple-700 rounded-lg p-4 mb-4">
                <h5 className="font-semibold text-purple-900 dark:text-purple-200 mb-2">⚡ Performance Metrics</h5>
                <div className="grid grid-cols-2 gap-2 text-sm text-purple-800 dark:text-purple-300">
                  <div>⏱️ Total Time: <span className="font-mono font-bold">{metrics.totalTime}ms</span></div>
                  <div>📝 Secret Size: <span className="font-mono font-bold">{metrics.secretSize} chars</span></div>
                  <div>🤖 Stego Size: <span className="font-mono font-bold">{metrics.stegoSize} chars</span></div>
                  <div>📈 Overhead: <span className="font-mono font-bold">{metrics.overhead} chars</span></div>
                </div>
              </div>
            )}
            <button
              onClick={copyToClipboard}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition"
            >
              Copy Stego Text to Clipboard
            </button>
            <p className="text-sm text-gray-500 mt-4 text-center">
              Your secret is hidden in this text. Share it with the recipient using the same decryption key to extract your message.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default TextEncrypt
