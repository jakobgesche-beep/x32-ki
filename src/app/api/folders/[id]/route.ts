import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'edge'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const userId = (session.user as { id: string }).id
  const { id } = await params

  const folder = await prisma.folder.findFirst({ where: { id, userId } })
  if (!folder) return NextResponse.json({ error: 'Nicht gefunden' }, { status: 404 })

  const { name, color } = await req.json()
  const updated = await prisma.folder.update({
    where: { id },
    data: { name: name?.trim() ?? folder.name, color: color ?? folder.color },
  })
  return NextResponse.json(updated)
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const userId = (session.user as { id: string }).id
  const { id } = await params

  const folder = await prisma.folder.findFirst({ where: { id, userId } })
  if (!folder) return NextResponse.json({ error: 'Nicht gefunden' }, { status: 404 })

  await prisma.folder.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
