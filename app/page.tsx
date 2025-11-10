import Link from 'next/link'

export default function Home () {
  return (
    <div className='min-h-screen bg-gray-50'>
      <div className='container mx-auto px-4 py-16'>
        <div className='max-w-4xl mx-auto text-center'>
          <h1 className='text-5xl font-bold text-gray-900 mb-6'>
            HTML Content Editor
          </h1>
          <p className='text-xl text-gray-600 mb-12'>
            Manage and edit your website content dynamically with a secure,
            user-friendly dashboard
          </p>

          <div className='grid md:grid-cols-2 gap-8 mt-12'>
            <Link
              href='/dashboard'
              className='block p-8 bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow border border-gray-200'
            >
              <div className='text-4xl mb-4'>📝</div>
              <h2 className='text-2xl font-bold text-gray-900 mb-3'>
                Dashboard
              </h2>
              <p className='text-gray-600'>
                Edit content, manage data, and update your website in real-time
              </p>
            </Link>

            <Link
              href='/preview'
              className='block p-8 bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow border border-gray-200'
            >
              <div className='text-4xl mb-4'>👁️</div>
              <h2 className='text-2xl font-bold text-gray-900 mb-3'>Preview</h2>
              <p className='text-gray-600'>
                View your website with live updates from the dashboard
              </p>
            </Link>
          </div>

          <div className='mt-12 p-6 bg-blue-50 rounded-lg border border-blue-200'>
            <h3 className='text-lg font-semibold text-gray-900 mb-2'>
              🔒 Security Features
            </h3>
            <ul className='text-left text-gray-700 space-y-1 max-w-2xl mx-auto'>
              <li>✓ Only string inputs accepted - no HTML injection</li>
              <li>✓ All HTML tags are escaped automatically</li>
              <li>✓ Image uploads generate secure links</li>
              <li>✓ Script tags and malicious code are blocked</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
