'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function Preview () {
  const [htmlContent, setHtmlContent] = useState('')
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetchHTML()
  }, [])

  const fetchHTML = async () => {
    try {
      setLoading(true)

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
          throw new Error('Error loading preview')
        }
      }
    } catch (err) {
      console.error('Error fetching HTML:', err)
      // Redirect to dashboard on error
      router.push('/dashboard')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#FBF8F3'
        }}
      >
        <div style={{ fontSize: '1.5rem', color: '#1A2332' }}>
          Loading preview...
        </div>
      </div>
    )
  }

  // Render the HTML directly - no wrapper, no buttons
  return <div dangerouslySetInnerHTML={{ __html: htmlContent }} />
}
