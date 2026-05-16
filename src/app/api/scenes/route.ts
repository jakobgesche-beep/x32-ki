import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'edge'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { parseScene, validateScene } from '@/lib/x32/parser'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const userId = (session.user as { id: string }).id

  const folderId = req.nextUrl.searchParams.get('folderId')
  const scenes = await prisma.scene.findMany({
    where: { userId, folderId: folderId || null },
    orderBy: { updatedAt: 'desc' },
  })
  return NextResponse.json(scenes)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const userId = (session.user as { id: string }).id

  const { name, description, content, folderId, tags, aiGenerated, aiPrompt } = await req.json()

  if (!name?.trim()) return NextResponse.json({ error: 'Name erforderlich' }, { status: 400 })
  if (!content?.trim()) return NextResponse.json({ error: 'Content erforderlich' }, { status: 400 })

  const parsed = parseScene(content)
  const validation = validateScene(parsed)
  if (!validation.valid) {
    return NextResponse.json({ error: 'Ungültige Szene', details: validation.errors }, { status: 400 })
  }

  const scene = await prisma.scene.create({
    data: {
      name: name.trim(),
      description: description || null,
      content: content.trim(),
      tags: tags || [],
      folderId: folderId || null,
      aiGenerated: aiGenerated || false,
      aiPrompt: aiPrompt || null,
      userId,
    },
  })
  return NextResponse.json(scene, { status: 201 })
}
