import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'edge'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const userId = (session.user as { id: string }).id

  const folders = await prisma.folder.findMany({
    where: { userId },
    orderBy: { name: 'asc' },
    include: { _count: { select: { scenes: true } }, children: true },
  })
  return NextResponse.json(folders)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const userId = (session.user as { id: string }).id

  const { name, color, parentId } = await req.json()
  if (!name?.trim()) return NextResponse.json({ error: 'Name erforderlich' }, { status: 400 })

  const folder = await prisma.folder.create({
    data: { name: name.trim(), color: color || '#6366f1', userId, parentId: parentId || null },
  })
  return NextResponse.json(folder, { status: 201 })
}
