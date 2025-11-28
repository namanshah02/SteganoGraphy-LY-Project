import { useState } from 'react'
import { Link } from 'react-router-dom'
import { decryptStegastamp, decryptCoverless } from '../utils/api'

function ImageDecrypt() {
  const [activeMethod, setActiveMethod] = useState('stegastamp')
  
  const [image, setImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [key, setKey] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  const handleImageDrop = (e) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file && file.type.startsWith('image/')) {
      setImage(file)
      setImagePreview(URL.createObjectURL(file))
    }
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setImage(file)
      setImagePreview(URL.createObjectURL(file))
    }
  }

  const handleDecrypt = async () => {
    setError(null)
    setResult(null)

    if (!key || key.length < 4) {
      setError('Decryption key must be at least 4 characters')
      return
    }

    if (!image) {
      setError('Please upload an image to decrypt')
      return
    }

    setLoading(true)

    try {
      let response
      if (activeMethod === 'stegastamp') {
        response = await decryptStegastamp(image, key)
      } else {
        response = await decryptCoverless(image, key)
      }

      setResult(response.secret_text)
    } catch (err) {
      setError(err.response?.data?.error || 'Decryption failed. Check your key and image.')
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setImage(null)
    setImagePreview(null)
    setKey('')
    setResult(null)
    setError(null)
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
          Image Decryption
        </h1>
        <Link to="/decrypt" className="text-green-600 hover:text-green-700 dark:text-green-400">
          ← Back to Methods
        </Link>
      </div>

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
              StegaStamp Decryption
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Extract hidden data from a stego image created with the StegaStamp method
            </p>
          </div>
        ) : (
          <div>
            <h3 className="text-2xl font-bold text-purple-600 dark:text-purple-400 mb-4">
              Coverless Decryption
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Extract data from a synthetic image created with the Coverless method
            </p>
          </div>
        )}

        <div
          className="border-4 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-8 mb-6 text-center hover:border-green-500 transition"
          onDrop={handleImageDrop}
          onDragOver={(e) => e.preventDefault()}
        >
          {imagePreview ? (
            <div>
              <img src={imagePreview} alt="To Decrypt" className="max-h-64 mx-auto mb-4 rounded" />
              <button
                onClick={() => { setImage(null); setImagePreview(null); }}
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
                {activeMethod === 'stegastamp' 
                  ? 'Drag and drop stego image here, or'
                  : 'Drag and drop generated image here, or'
                }
              </p>
              <label className="cursor-pointer text-green-600 hover:text-green-700">
                browse files
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            </div>
          )}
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
            'Decrypt'
          )}
        </button>

        {result && (
          <div className="mt-8 border-t border-gray-200 dark:border-gray-700 pt-8">
            <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Decrypted Secret Message
            </h4>
            <div className="bg-green-50 dark:bg-green-900 border border-green-300 dark:border-green-700 rounded-lg p-6">
              <p className="text-gray-900 dark:text-white whitespace-pre-wrap break-words">
                {result}
              </p>
            </div>
            <button
              onClick={() => {
                navigator.clipboard.writeText(result)
                alert('Copied to clipboard!')
              }}
              className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition"
            >
              Copy to Clipboard
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default ImageDecrypt
