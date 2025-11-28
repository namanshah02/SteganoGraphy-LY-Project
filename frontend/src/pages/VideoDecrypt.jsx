import { useState } from 'react'
import { Link } from 'react-router-dom'
import { decryptVideo } from '../utils/api'

function VideoDecrypt() {
  const [video, setVideo] = useState(null)
  const [videoName, setVideoName] = useState('')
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
      setResult(null)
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
      setResult(null)
    } else {
      setError('Please upload a valid video file')
    }
  }

  const handleDecrypt = async () => {
    setError(null)
    setResult(null)

    if (!video) {
      setError('Please upload a video file')
      return
    }

    setLoading(true)

    try {
      const response = await decryptVideo(video, key)
      setResult(response.secret_text)
    } catch (err) {
      setError(err.response?.data?.error || 'Extraction failed. No VSTM metadata found or wrong key.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
          Video Decryption
        </h1>
        <Link to="/decrypt" className="text-green-600 hover:text-green-700 dark:text-green-400">
          ← Back to Methods
        </Link>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
        <h3 className="text-2xl font-bold text-purple-600 dark:text-purple-400 mb-4">
          VSTM - Video Steganography Extraction
        </h3>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Extract hidden messages from video metadata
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
                onClick={() => { setVideo(null); setVideoName(''); setResult(null); }}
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
                Drag and drop stego video here, or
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
            Decryption Key (Optional)
          </label>
          <input
            type="password"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="Enter the same key used for encryption (if any)"
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
          <p className="text-sm text-gray-500 mt-1">
            Leave empty if no encryption key was used during embedding
          </p>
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
              Extracting Message...
            </span>
          ) : (
            'Extract Message'
          )}
        </button>

        {result && (
          <div className="mt-8 border-t border-gray-200 dark:border-gray-700 pt-8">
            <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Extracted Secret Message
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

export default VideoDecrypt
