import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs/promises'
import path from 'path'
import { ContentData } from '@/types/content'

const DATA_FILE_PATH = path.join(process.cwd(), 'data', 'content.json')

export async function GET () {
  try {
    const fileContent = await fs.readFile(DATA_FILE_PATH, 'utf-8')
    const data: ContentData = JSON.parse(fileContent)

    return NextResponse.json(data)
  } catch (error) {
    console.error('Error reading content file:', error)
    return NextResponse.json(
      { error: 'Failed to read content data' },
      { status: 500 }
    )
  }
}

export async function POST (request: NextRequest) {
  try {
    const data: ContentData = await request.json()

    // Write updated data to JSON file
    await fs.writeFile(DATA_FILE_PATH, JSON.stringify(data, null, 2), 'utf-8')

    return NextResponse.json({
      success: true,
      message: 'Content updated successfully'
    })
  } catch (error) {
    console.error('Error updating content file:', error)
    return NextResponse.json(
      { error: 'Failed to update content data' },
      { status: 500 }
    )
  }
}
