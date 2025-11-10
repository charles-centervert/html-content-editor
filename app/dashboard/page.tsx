'use client'

import { useState, useEffect } from 'react'
import { ContentData, Book, Award, SocialLink } from '@/types/content'
import { validateInput, sanitizeString } from '@/lib/security'
import Link from 'next/link'

interface Version {
  filename: string
  timestamp: number
  date: string
}

export default function Dashboard () {
  const [content, setContent] = useState<ContentData>({
    authorName: '',
    subtitle: '',
    tagline: '',
    bioParagraph1: '',
    bioParagraph2: '',
    bioParagraph3: '',
    awards: [],
    books: [],
    contactEmail: '',
    contactMessage: '',
    socialLinks: []
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [versions, setVersions] = useState<Version[]>([])
  const [showVersions, setShowVersions] = useState(false)
  const [rollingBack, setRollingBack] = useState(false)
  const isVercel =
    typeof window !== 'undefined' &&
    window.location.hostname.includes('vercel.app')

  useEffect(() => {
    fetchContent()
    fetchVersions()
  }, [])

  const fetchContent = async () => {
    try {
      const response = await fetch('/api/content')
      const data = await response.json()
      setContent(data)
    } catch (error) {
      console.error('Error fetching content:', error)
      setMessage('Error loading content')
    } finally {
      setLoading(false)
    }
  }

  const fetchVersions = async () => {
    try {
      const response = await fetch('/api/versions')
      if (response.ok) {
        const data = await response.json()
        setVersions(data)
      }
    } catch (error) {
      console.error('Error fetching versions:', error)
    }
  }

  const handleRollback = async (filename: string) => {
    if (
      !confirm(
        'Are you sure you want to rollback to this version? Current unsaved changes will be lost.'
      )
    ) {
      return
    }

    setRollingBack(true)
    try {
      const response = await fetch('/api/versions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename })
      })

      if (response.ok) {
        setMessage('Successfully rolled back to selected version!')
        await fetchContent()
        await fetchVersions()
      } else {
        setMessage('Error rolling back version')
      }
    } catch (error) {
      console.error('Error rolling back:', error)
      setMessage('Error rolling back version')
    } finally {
      setRollingBack(false)
    }
  }

  const handleInputChange = (field: keyof ContentData, value: string) => {
    if (!validateInput(value)) {
      setMessage(
        'Invalid input detected. Scripts and event handlers are not allowed.'
      )
      return
    }

    setContent(prev => ({ ...prev, [field]: sanitizeString(value) }))
    setMessage('')
  }

  const handleAddBook = () => {
    const newBook: Book = {
      id: Date.now().toString(),
      title: '',
      year: '',
      description: '',
      review: '',
      coverColor: 'navy'
    }
    setContent(prev => ({ ...prev, books: [...prev.books, newBook] }))
  }

  const handleRemoveBook = (id: string) => {
    setContent(prev => ({
      ...prev,
      books: prev.books.filter(book => book.id !== id)
    }))
  }

  const handleBookChange = (id: string, field: keyof Book, value: string) => {
    if (!validateInput(value)) {
      setMessage(
        'Invalid input detected. Scripts and event handlers are not allowed.'
      )
      return
    }

    setContent(prev => ({
      ...prev,
      books: prev.books.map(book =>
        book.id === id ? { ...book, [field]: sanitizeString(value) } : book
      )
    }))
    setMessage('')
  }

  const handleAddAward = () => {
    const newAward: Award = {
      id: Date.now().toString(),
      title: ''
    }
    setContent(prev => ({ ...prev, awards: [...prev.awards, newAward] }))
  }

  const handleRemoveAward = (id: string) => {
    setContent(prev => ({
      ...prev,
      awards: prev.awards.filter(award => award.id !== id)
    }))
  }

  const handleAwardChange = (id: string, value: string) => {
    if (!validateInput(value)) {
      setMessage(
        'Invalid input detected. Scripts and event handlers are not allowed.'
      )
      return
    }

    setContent(prev => ({
      ...prev,
      awards: prev.awards.map(award =>
        award.id === id ? { ...award, title: sanitizeString(value) } : award
      )
    }))
    setMessage('')
  }

  const handleAddSocialLink = () => {
    const newLink: SocialLink = {
      platform: '',
      url: ''
    }
    setContent(prev => ({
      ...prev,
      socialLinks: [...prev.socialLinks, newLink]
    }))
  }

  const handleRemoveSocialLink = (index: number) => {
    setContent(prev => ({
      ...prev,
      socialLinks: prev.socialLinks.filter((_, i) => i !== index)
    }))
  }

  const handleSocialLinkChange = (
    index: number,
    field: keyof SocialLink,
    value: string
  ) => {
    if (!validateInput(value)) {
      setMessage(
        'Invalid input detected. Scripts and event handlers are not allowed.'
      )
      return
    }

    setContent(prev => ({
      ...prev,
      socialLinks: prev.socialLinks.map((link, i) =>
        i === index ? { ...link, [field]: sanitizeString(value) } : link
      )
    }))
    setMessage('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage('')

    try {
      // Save content
      const saveResponse = await fetch('/api/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(content)
      })

      if (!saveResponse.ok) throw new Error('Failed to save content')

      // Generate HTML with versioning, pass content for Vercel
      const generateResponse = await fetch(
        '/api/generate-html?saveVersion=true',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ saveVersion: true, content })
        }
      )

      if (!generateResponse.ok) throw new Error('Failed to generate HTML')

      const result = await generateResponse.json()
      setMessage(
        result.message || '✅ Content saved and website generated successfully!'
      )
      window.scrollTo({ top: 0, behavior: 'smooth' })
      await fetchVersions()
    } catch (error) {
      console.error('Error saving:', error)
      setMessage('❌ Error saving content')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className='min-h-screen flex items-center justify-center bg-gray-50'>
        <div className='text-xl text-gray-600'>Loading...</div>
      </div>
    )
  }

  return (
    <div className='min-h-screen bg-gray-50'>
      <header className='bg-white shadow-sm border-b border-gray-200'>
        <div className='max-w-6xl mx-auto px-6 py-4 flex justify-between items-center'>
          <h1 className='text-3xl font-bold text-gray-900'>
            Author Website Dashboard
          </h1>
          <div className='flex gap-4'>
            <Link
              href='/preview'
              className='px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors'
              target='_blank'
            >
              Preview
            </Link>
            <button
              onClick={() => setShowVersions(!showVersions)}
              className='px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors'
            >
              {showVersions ? 'Hide' : 'Show'} Versions ({versions.length})
            </button>
          </div>
        </div>
      </header>

      <main className='max-w-6xl mx-auto px-6 py-8'>
        {isVercel && (
          <div className='mb-6 p-4 bg-yellow-100 border-2 border-yellow-400 rounded-lg'>
            <p className='text-yellow-900'>
              <strong>⚠️ Demo Mode:</strong> This is a Vercel deployment.
              Changes you make will generate a preview but won't be saved
              permanently. For full functionality with data persistence, run
              this project locally or connect a database.
            </p>
          </div>
        )}

        {message && (
          <div
            className={`mb-6 p-4 rounded-lg ${
              message.includes('✅')
                ? 'bg-green-100 text-green-800 border border-green-200'
                : message.includes('❌')
                ? 'bg-red-100 text-red-800 border border-red-200'
                : 'bg-yellow-100 text-yellow-800 border border-yellow-200'
            }`}
          >
            {message}
          </div>
        )}

        {showVersions && versions.length > 0 && (
          <div className='mb-6 bg-white p-6 rounded-lg shadow-sm border border-gray-200'>
            <h2 className='text-xl font-bold text-gray-900 mb-4'>
              Version History
            </h2>
            <div className='space-y-2'>
              {versions.map(version => (
                <div
                  key={version.filename}
                  className='flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors'
                >
                  <div>
                    <span className='font-medium text-gray-900'>
                      {version.date}
                    </span>
                    <span className='text-sm text-gray-500 ml-3'>
                      ({version.filename})
                    </span>
                  </div>
                  <button
                    onClick={() => handleRollback(version.filename)}
                    disabled={rollingBack}
                    className='px-4 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors'
                  >
                    {rollingBack ? 'Rolling back...' : 'Rollback'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className='space-y-8'>
          {/* Hero Section */}
          <section className='bg-white p-6 rounded-lg shadow-sm border border-gray-200'>
            <h2 className='text-2xl font-bold text-gray-900 mb-6'>
              Hero Section
            </h2>
            <div className='space-y-4'>
              <div>
                <label className='block font-semibold text-gray-800 mb-2'>
                  Author Name
                </label>
                <input
                  type='text'
                  value={content.authorName}
                  onChange={e =>
                    handleInputChange('authorName', e.target.value)
                  }
                  className='w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none text-gray-900 bg-white'
                  required
                />
              </div>
              <div>
                <label className='block font-semibold text-gray-800 mb-2'>
                  Subtitle
                </label>
                <input
                  type='text'
                  value={content.subtitle}
                  onChange={e => handleInputChange('subtitle', e.target.value)}
                  className='w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none text-gray-900 bg-white'
                  placeholder='e.g., Award-Winning Author of Historical Fiction'
                />
              </div>
              <div>
                <label className='block font-semibold text-gray-800 mb-2'>
                  Tagline (Appears in quotes)
                </label>
                <input
                  type='text'
                  value={content.tagline}
                  onChange={e => handleInputChange('tagline', e.target.value)}
                  className='w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none text-gray-900 bg-white'
                  placeholder='e.g., Stories that transport you through time'
                />
              </div>
            </div>
          </section>

          {/* About Section */}
          <section className='bg-white p-6 rounded-lg shadow-sm border border-gray-200'>
            <h2 className='text-2xl font-bold text-gray-900 mb-6'>
              About Section
            </h2>
            <div className='space-y-4'>
              <div>
                <label className='block font-semibold text-gray-800 mb-2'>
                  Biography Paragraph 1
                </label>
                <textarea
                  value={content.bioParagraph1}
                  onChange={e =>
                    handleInputChange('bioParagraph1', e.target.value)
                  }
                  className='w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none text-gray-900 bg-white'
                  rows={3}
                />
              </div>
              <div>
                <label className='block font-semibold text-gray-800 mb-2'>
                  Biography Paragraph 2
                </label>
                <textarea
                  value={content.bioParagraph2}
                  onChange={e =>
                    handleInputChange('bioParagraph2', e.target.value)
                  }
                  className='w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none text-gray-900 bg-white'
                  rows={3}
                />
              </div>
              <div>
                <label className='block font-semibold text-gray-800 mb-2'>
                  Biography Paragraph 3
                </label>
                <textarea
                  value={content.bioParagraph3}
                  onChange={e =>
                    handleInputChange('bioParagraph3', e.target.value)
                  }
                  className='w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none text-gray-900 bg-white'
                  rows={3}
                />
              </div>

              {/* Awards */}
              <div className='mt-6'>
                <div className='flex justify-between items-center mb-4'>
                  <label className='block font-semibold text-gray-800'>
                    Awards & Recognition
                  </label>
                  <button
                    type='button'
                    onClick={handleAddAward}
                    className='px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors'
                  >
                    + Add Award
                  </button>
                </div>
                <div className='space-y-3'>
                  {content.awards.map(award => (
                    <div key={award.id} className='flex gap-3'>
                      <input
                        type='text'
                        value={award.title}
                        onChange={e =>
                          handleAwardChange(award.id, e.target.value)
                        }
                        placeholder='Award title'
                        className='flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none text-gray-900 bg-white'
                      />
                      <button
                        type='button'
                        onClick={() => handleRemoveAward(award.id)}
                        className='px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors'
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Books Section */}
          <section className='bg-white p-6 rounded-lg shadow-sm border border-gray-200'>
            <div className='flex justify-between items-center mb-6'>
              <h2 className='text-2xl font-bold text-gray-900'>Books</h2>
              <button
                type='button'
                onClick={handleAddBook}
                className='px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors'
              >
                + Add Book
              </button>
            </div>
            <div className='space-y-6'>
              {content.books.map(book => (
                <div
                  key={book.id}
                  className='p-5 bg-gray-50 rounded-lg border border-gray-300'
                >
                  <div className='space-y-4'>
                    <div className='grid grid-cols-2 gap-4'>
                      <div>
                        <label className='block font-semibold text-gray-800 mb-2'>
                          Book Title
                        </label>
                        <input
                          type='text'
                          value={book.title}
                          onChange={e =>
                            handleBookChange(book.id, 'title', e.target.value)
                          }
                          className='w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none text-gray-900 bg-white'
                        />
                      </div>
                      <div>
                        <label className='block font-semibold text-gray-800 mb-2'>
                          Year Published
                        </label>
                        <input
                          type='text'
                          value={book.year}
                          onChange={e =>
                            handleBookChange(book.id, 'year', e.target.value)
                          }
                          className='w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none text-gray-900 bg-white'
                          placeholder='e.g., 2023'
                        />
                      </div>
                    </div>
                    <div>
                      <label className='block font-semibold text-gray-800 mb-2'>
                        Description
                      </label>
                      <textarea
                        value={book.description}
                        onChange={e =>
                          handleBookChange(
                            book.id,
                            'description',
                            e.target.value
                          )
                        }
                        className='w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none text-gray-900 bg-white'
                        rows={3}
                      />
                    </div>
                    <div>
                      <label className='block font-semibold text-gray-800 mb-2'>
                        Review Quote
                      </label>
                      <textarea
                        value={book.review}
                        onChange={e =>
                          handleBookChange(book.id, 'review', e.target.value)
                        }
                        className='w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none text-gray-900 bg-white'
                        rows={2}
                        placeholder='e.g., "A masterpiece of historical fiction" - The New York Times'
                      />
                    </div>
                    <div>
                      <label className='block font-semibold text-gray-800 mb-2'>
                        Cover Color
                      </label>
                      <select
                        value={book.coverColor}
                        onChange={e =>
                          handleBookChange(
                            book.id,
                            'coverColor',
                            e.target.value
                          )
                        }
                        className='w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none text-gray-900 bg-white'
                      >
                        <option value='navy'>Navy (Default)</option>
                        <option value='gold'>Gold</option>
                        <option value='teal'>Teal</option>
                      </select>
                    </div>
                    <button
                      type='button'
                      onClick={() => handleRemoveBook(book.id)}
                      className='w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors'
                    >
                      Remove Book
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Contact Section */}
          <section className='bg-white p-6 rounded-lg shadow-sm border border-gray-200'>
            <h2 className='text-2xl font-bold text-gray-900 mb-6'>
              Contact Section
            </h2>
            <div className='space-y-4'>
              <div>
                <label className='block font-semibold text-gray-800 mb-2'>
                  Contact Email
                </label>
                <input
                  type='email'
                  value={content.contactEmail}
                  onChange={e =>
                    handleInputChange('contactEmail', e.target.value)
                  }
                  className='w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none text-gray-900 bg-white'
                  placeholder='author@example.com'
                />
              </div>
              <div>
                <label className='block font-semibold text-gray-800 mb-2'>
                  Contact Message
                </label>
                <textarea
                  value={content.contactMessage}
                  onChange={e =>
                    handleInputChange('contactMessage', e.target.value)
                  }
                  className='w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none text-gray-900 bg-white'
                  rows={3}
                  placeholder='Message displayed in contact section'
                />
              </div>

              {/* Social Links */}
              <div className='mt-6'>
                <div className='flex justify-between items-center mb-4'>
                  <label className='block font-semibold text-gray-800'>
                    Social Media Links
                  </label>
                  <button
                    type='button'
                    onClick={handleAddSocialLink}
                    className='px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors'
                  >
                    + Add Social Link
                  </button>
                </div>
                <div className='space-y-3'>
                  {content.socialLinks.map((link, index) => (
                    <div key={index} className='flex gap-3'>
                      <input
                        type='text'
                        value={link.platform}
                        onChange={e =>
                          handleSocialLinkChange(
                            index,
                            'platform',
                            e.target.value
                          )
                        }
                        placeholder='Platform (e.g., Twitter, Instagram)'
                        className='flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none text-gray-900 bg-white'
                      />
                      <input
                        type='text'
                        value={link.url}
                        onChange={e =>
                          handleSocialLinkChange(index, 'url', e.target.value)
                        }
                        placeholder='URL'
                        className='flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none text-gray-900 bg-white'
                      />
                      <button
                        type='button'
                        onClick={() => handleRemoveSocialLink(index)}
                        className='px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors'
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Submit Button */}
          <div className='flex justify-center pt-6'>
            <button
              type='submit'
              disabled={saving}
              className='px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors text-lg font-semibold'
            >
              {saving ? 'Saving...' : '💾 Save All Changes'}
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}
