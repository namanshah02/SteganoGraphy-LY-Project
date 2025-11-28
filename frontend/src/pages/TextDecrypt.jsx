import { useState } from 'react'
import { Link } from 'react-router-dom'
import { decryptText, decryptTextLLM } from '../utils/api'

function TextDecrypt() {
  const [stegoText, setStegoText] = useState('')
  const [key, setKey] = useState('')
  const [method, setMethod] = useState('zero-width')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [metrics, setMetrics] = useState(null)

  const handleDecrypt = async () => {
    setError(null)
    setResult(null)
    setMetrics(null)

    if (!key || key.length < 4) {
      setError('Decryption key must be at least 4 characters')
      return
    }

    if (!stegoText) {
      setError('Please paste the stego text')
      return
    }

    setLoading(true)
    const startTime = performance.now()

    try {
      if (method === 'llm') {
        const response = await decryptTextLLM(stegoText, key)
        setResult(response.secret_text)
        const endTime = performance.now()
        setMetrics({
          totalTime: (endTime - startTime).toFixed(2),
          stegoSize: stegoText.length,
          recoveredSize: response.secret_text?.length || 0,
          method: 'LLM'
        })
      } else {
        const response = await decryptText(stegoText, key)
        setResult(response.secret_text)
        const endTime = performance.now()
        setMetrics({
          totalTime: (endTime - startTime).toFixed(2),
          stegoSize: stegoText.length,
          recoveredSize: response.secret_text?.length || 0,
          method: 'Zero-Width'
        })
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Decryption failed. Check your key and data.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
          Text Decryption
        </h1>
        <Link to="/decrypt" className="text-green-600 hover:text-green-700 dark:text-green-400">
          ← Back to Methods
        </Link>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
        <h3 className="text-2xl font-bold text-green-600 dark:text-green-400 mb-4">
          Text Steganography Decryption
        </h3>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Extract and decrypt your hidden message securely
        </p>

        <div className="mb-6">
          <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2">
            Decryption Method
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
            Stego Text
          </label>
          <textarea
            value={stegoText}
            onChange={(e) => setStegoText(e.target.value)}
            placeholder={method === 'zero-width' 
              ? "Paste the stego text here (the text containing hidden zero-width characters)..." 
              : "Paste the AI-generated cover text with hidden secret here..."}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
            rows="6"
          />
          <p className="text-sm text-gray-500 mt-1">
            {method === 'zero-width'
              ? `${stegoText.length} characters (includes hidden zero-width characters)`
              : `${stegoText.length} characters (secret is hidden in this text)`}
          </p>
        </div>

        <div className="mb-6">
          <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2">
            Decryption Key (Mandatory)
          </label>
          <input
            type="password"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="Enter the same key used for encryption"
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>

        {error && (
          <div className="bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-200 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        <button
          onClick={handleDecrypt}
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
              Decrypting...
            </span>
          ) : (
            'Extract & Decrypt'
          )}
        </button>

        {result && (
          <div className="mt-8 border-t border-gray-200 dark:border-gray-700 pt-8">
            <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Decrypted Secret Message
            </h4>
            <div className="bg-green-50 dark:bg-green-900 border border-green-300 dark:border-green-700 rounded-lg p-6 mb-4">
              <p className="text-gray-900 dark:text-white whitespace-pre-wrap break-words">
                {result}
              </p>
            </div>
            {metrics && (
              <div className="bg-purple-50 dark:bg-purple-900 border border-purple-300 dark:border-purple-700 rounded-lg p-4 mb-4">
                <h5 className="font-semibold text-purple-900 dark:text-purple-200 mb-2">⚡ Performance Metrics</h5>
                <div className="grid grid-cols-2 gap-2 text-sm text-purple-800 dark:text-purple-300">
                  <div>⏱️ Total Time: <span className="font-mono font-bold">{metrics.totalTime}ms</span></div>
                  <div>📊 Method: <span className="font-mono font-bold">{metrics.method}</span></div>
                  <div>📥 Stego Size: <span className="font-mono font-bold">{metrics.stegoSize} chars</span></div>
                  <div>📤 Recovered: <span className="font-mono font-bold">{metrics.recoveredSize} chars</span></div>
                </div>
              </div>
            )}
            <button
              onClick={() => {
                navigator.clipboard.writeText(result)
                alert('Copied to clipboard!')
              }}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition"
            >
              Copy to Clipboard
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default TextDecrypt
