import { useState } from 'react'
import { Link } from 'react-router-dom'
import { encryptVideo } from '../utils/api'

function VideoEncrypt() {
  const [video, setVideo] = useState(null)
  const [videoName, setVideoName] = useState('')
  const [secretText, setSecretText] = useState('')
  const [key, setKey] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  const handleVideoChange = (e) => {
    const file = e.target.files[0]
    if (file && file.type.startsWith('video/')) {
      setVideo(file)
      setVideoName(file.name)
      setError(null)
    } else {
      setError('Please upload a valid video file')
    }
  }

  const handleVideoDrop = (e) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file && file.type.startsWith('video/')) {
      setVideo(file)
      setVideoName(file.name)
      setError(null)
    } else {
      setError('Please upload a valid video file')
    }
  }

  const handleEncrypt = async () => {
    setError(null)
    setResult(null)

    if (!video) {
      setError('Please upload a video file')
      return
    }

    if (!secretText) {
      setError('Please enter secret message')
      return
    }

    setLoading(true)

    try {
      const blob = await encryptVideo(video, secretText, key)
      setResult(blob)
    } catch (err) {
      setError(err.response?.data?.error || 'Encryption failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = () => {
    if (result) {
      const url = URL.createObjectURL(result)
      const a = document.createElement('a')
      a.href = url
      const baseName = videoName.replace(/\.[^/.]+$/, '')
      a.download = `vstm_${baseName}.mp4`
      a.click()
    }
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
          Video Encryption
        </h1>
        <Link to="/encrypt" className="text-blue-600 hover:text-blue-700 dark:text-blue-400">
          ← Back to Methods
        </Link>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
        <h3 className="text-2xl font-bold text-purple-600 dark:text-purple-400 mb-4">
          VSTM - Video Steganography Through Metadata
        </h3>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Embed secret messages in video metadata with perfect fidelity preservation - no pixel modification
        </p>

        <div
          className="border-4 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-8 mb-6 text-center hover:border-purple-500 transition"
          onDrop={handleVideoDrop}
          onDragOver={(e) => e.preventDefault()}
        >
          {videoName ? (
            <div>
              <svg
                className="w-16 h-16 mx-auto mb-4 text-purple-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
              <p className="text-gray-900 dark:text-white font-semibold mb-2">{videoName}</p>
              <p className="text-gray-500 text-sm mb-4">
                {(video.size / (1024 * 1024)).toFixed(2)} MB
              </p>
              <button
                onClick={() => { setVideo(null); setVideoName(''); }}
                className="text-red-600 hover:text-red-700"
              >
                Remove Video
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
                Drag and drop video file here, or
              </p>
              <label className="cursor-pointer text-purple-600 hover:text-purple-700">
                browse files
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleVideoChange}
                  className="hidden"
                />
              </label>
            </div>
          )}
        </div>

        <div className="mb-6">
          <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2">
            Secret Message
          </label>
          <textarea
            value={secretText}
            onChange={(e) => setSecretText(e.target.value)}
            placeholder="Enter your secret message here..."
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            rows="4"
          />
          <p className="text-sm text-gray-500 mt-1">
            {secretText.length} characters
          </p>
        </div>

        <div className="mb-6">
          <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2">
            Encryption Key (Optional)
          </label>
          <input
            type="password"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="Enter an encryption key for additional security"
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
          <p className="text-sm text-gray-500 mt-1">
            Optional XOR encryption for added security
          </p>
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
              : 'bg-purple-600 hover:bg-purple-700'
          }`}
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Embedding Message...
            </span>
          ) : (
            'Embed Message'
          )}
        </button>

        {result && (
          <div className="mt-8 border-t border-gray-200 dark:border-gray-700 pt-8">
            <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Success! Message Embedded
            </h4>
            <div className="bg-green-50 dark:bg-green-900 border border-green-300 dark:border-green-700 rounded-lg p-6 mb-4">
              <p className="text-gray-900 dark:text-white">
                Your secret message has been embedded in the video metadata. The video quality remains unchanged.
              </p>
            </div>
            <button
              onClick={handleDownload}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg transition"
            >
              Download Stego Video
            </button>
          </div>
        )}

        <div className="mt-8 bg-gray-100 dark:bg-gray-700 rounded-xl p-6">
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
            VSTM Technical Details
          </h4>
          <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
            <li className="flex items-center">
              <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              Perfect fidelity - No pixel modification
            </li>
            <li className="flex items-center">
              <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              Metadata embedding in video container
            </li>
            <li className="flex items-center">
              <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              Optional XOR encryption for security
            </li>
            <li className="flex items-center">
              <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              Base64 encoding for safe transport
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default VideoEncrypt
