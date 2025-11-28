import { Link } from 'react-router-dom'

function ModuleSelect({ mode }) {
  const isEncrypt = mode === 'encrypt'
  
  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4 text-center">
        {isEncrypt ? 'Encrypt Secret Data' : 'Decrypt Secret Data'}
      </h1>
      <p className="text-xl text-gray-600 dark:text-gray-300 mb-12 text-center">
        Select a steganography method
      </p>

      <div className="grid md:grid-cols-3 gap-8">
        <Link
          to={isEncrypt ? '/encrypt/image' : '/decrypt/image'}
          className="group bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-2 border-2 border-transparent hover:border-blue-500"
        >
          <div className="text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
              Image Steganography
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              {isEncrypt 
                ? 'Hide secret messages inside images using LSB encoding or generate synthetic images'
                : 'Extract hidden messages from stego images or synthetic images'
              }
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-full text-sm">
                StegaStamp
              </span>
              <span className="px-3 py-1 bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 rounded-full text-sm">
                Coverless
              </span>
            </div>
          </div>
        </Link>

        <Link
          to={isEncrypt ? '/encrypt/text' : '/decrypt/text'}
          className="group bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-2 border-2 border-transparent hover:border-green-500"
        >
          <div className="text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
              Text Steganography
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              {isEncrypt 
                ? 'Embed encrypted messages within carrier text using invisible zero-width characters'
                : 'Extract and decrypt hidden messages from stego text'
              }
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              <span className="px-3 py-1 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded-full text-sm">
                AES-GCM
              </span>
              <span className="px-3 py-1 bg-teal-100 dark:bg-teal-900 text-teal-700 dark:text-teal-300 rounded-full text-sm">
                Zero-Width
              </span>
            </div>
          </div>
        </Link>

        <Link
          to={isEncrypt ? '/encrypt/video' : '/decrypt/video'}
          className="group bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-2 border-2 border-transparent hover:border-purple-500"
        >
          <div className="text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
              Video Steganography
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              {isEncrypt 
                ? 'Embed secret messages in video metadata with perfect quality preservation'
                : 'Extract hidden messages from video metadata'
              }
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              <span className="px-3 py-1 bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 rounded-full text-sm">
                VSTM
              </span>
              <span className="px-3 py-1 bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 rounded-full text-sm">
                Metadata
              </span>
            </div>
          </div>
        </Link>
      </div>

      <div className="mt-12 text-center">
        <Link
          to="/"
          className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition"
        >
          ← Back to Home
        </Link>
      </div>
    </div>
  )
}

export default ModuleSelect
