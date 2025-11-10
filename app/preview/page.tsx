'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function Preview () {
  const [htmlContent, setHtmlContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchHTML()
  }, [])

  const fetchHTML = async () => {
    try {
      setLoading(true)
      setError('')

      // Generate the HTML without saving a version
      const generateResponse = await fetch('/api/generate-html', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ saveVersion: false })
      })

      if (!generateResponse.ok) {
        throw new Error('Failed to generate HTML')
      }

      const generateData = await generateResponse.json()

      // If we're on Vercel, the HTML is returned directly
      if (generateData.html) {
        setHtmlContent(generateData.html)
      } else {
        // Otherwise fetch it from the file
        const response = await fetch('/api/generate-html')
        if (response.ok) {
          const html = await response.text()
          setHtmlContent(html)
        } else {
          setError('Error loading preview')
        }
      }
    } catch (err) {
      console.error('Error fetching HTML:', err)
      setError('Error loading preview')
    } finally {
      setLoading(false)
    }
  }

  const handleRefresh = () => {
    fetchHTML()
  }

  if (loading) {
    return (
      <div className='min-h-screen flex items-center justify-center bg-gray-50'>
        <div className='text-xl'>Loading preview...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className='min-h-screen flex items-center justify-center bg-gray-50'>
        <div className='text-center'>
          <div className='text-xl text-red-600 mb-4'>{error}</div>
          <Link
            href='/dashboard'
            className='px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700'
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className='min-h-screen bg-gray-50'>
      <div className='bg-white border-b shadow-sm sticky top-0 z-10'>
        <div className='container mx-auto px-4 py-4'>
          <div className='flex justify-between items-center'>
            <h1 className='text-2xl font-bold'>Preview</h1>
            <div className='flex gap-4'>
              <button
                onClick={handleRefresh}
                className='px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700'
              >
                🔄 Refresh
              </button>
              <Link
                href='/dashboard'
                className='px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700'
              >
                Edit
              </Link>
              <Link
                href='/'
                className='px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700'
              >
                Home
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className='container mx-auto px-4 py-6'>
        <div className='bg-white rounded-lg shadow-lg overflow-hidden'>
          <iframe
            srcDoc={htmlContent}
            className='w-full'
            style={{ height: 'calc(100vh - 180px)', minHeight: '600px' }}
            title='Website Preview'
            sandbox='allow-scripts allow-same-origin'
          />
        </div>

        <div className='mt-4 p-4 bg-blue-50 rounded-lg'>
          <p className='text-sm text-gray-700'>
            💡 <strong>Tip:</strong> This is a live preview of your website.
            Make changes in the dashboard and click "Refresh" to see updates.
          </p>
        </div>
      </div>
    </div>
  )
}
