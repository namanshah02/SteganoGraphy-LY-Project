import { Link } from 'react-router-dom'

function Home() {
  return (
    <div className="max-w-6xl mx-auto">
      <div className="text-center py-16">
        <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-4">
          Unified Steganography Platform
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-300 mb-12">
          Hide or reveal data using advanced steganography methods
        </p>

        <div className="grid md:grid-cols-2 gap-8 mb-16">
          <Link
            to="/encrypt"
            className="group bg-gradient-to-br from-blue-500 to-purple-600 p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-1"
          >
            <div className="text-white">
              <svg
                className="w-16 h-16 mx-auto mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
              <h2 className="text-3xl font-bold mb-2">Encrypt</h2>
              <p className="text-blue-100">Hide secret data into images, text, or video</p>
            </div>
          </Link>

          <Link
            to="/decrypt"
            className="group bg-gradient-to-br from-green-500 to-teal-600 p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-1"
          >
            <div className="text-white">
              <svg
                className="w-16 h-16 mx-auto mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z"
                />
              </svg>
              <h2 className="text-3xl font-bold mb-2">Decrypt</h2>
              <p className="text-green-100">Reveal hidden data from encrypted media</p>
            </div>
          </Link>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 mb-8">
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            Three Steganography Methods
          </h3>
          
          <div className="grid md:grid-cols-3 gap-6 text-left">
            <div className="p-6 border-2 border-blue-200 dark:border-blue-800 rounded-xl">
              <h4 className="text-xl font-bold text-blue-600 dark:text-blue-400 mb-3">
                Image Steganography
              </h4>
              <p className="text-gray-700 dark:text-gray-300 mb-3">
                Hide data in images using two methods:
              </p>
              <ul className="list-disc list-inside text-gray-600 dark:text-gray-400 space-y-1">
                <li>StegaStamp: LSB encoding in cover images</li>
                <li>Coverless: AI-generated pattern images</li>
                <li>Secure key-based encryption</li>
              </ul>
            </div>

            <div className="p-6 border-2 border-green-200 dark:border-green-800 rounded-xl">
              <h4 className="text-xl font-bold text-green-600 dark:text-green-400 mb-3">
                Text Steganography
              </h4>
              <p className="text-gray-700 dark:text-gray-300 mb-3">
                Embed encrypted messages in text:
              </p>
              <ul className="list-disc list-inside text-gray-600 dark:text-gray-400 space-y-1">
                <li>AES-GCM encryption</li>
                <li>Zero-width character encoding</li>
                <li>Invisible to human eyes</li>
              </ul>
            </div>

            <div className="p-6 border-2 border-purple-200 dark:border-purple-800 rounded-xl">
              <h4 className="text-xl font-bold text-purple-600 dark:text-purple-400 mb-3">
                Video Steganography
              </h4>
              <p className="text-gray-700 dark:text-gray-300 mb-3">
                VSTM - Video Steganography Through Metadata:
              </p>
              <ul className="list-disc list-inside text-gray-600 dark:text-gray-400 space-y-1">
                <li>Perfect fidelity preservation</li>
                <li>No pixel modification</li>
                <li>Robust to compression</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="bg-gray-100 dark:bg-gray-800 rounded-xl p-6">
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
            Key Features
          </h4>
          <div className="grid md:grid-cols-3 gap-4 text-sm text-gray-700 dark:text-gray-300">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              Secure encryption
            </div>
            <div className="flex items-center">
              <svg className="w-5 h-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              No data storage
            </div>
            <div className="flex items-center">
              <svg className="w-5 h-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              Easy to use
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home
