import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import SceneGrid from '@/components/dashboard/SceneGrid'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  const userId = (session!.user as { id: string }).id

  const [scenes, folders] = await Promise.all([
    prisma.scene.findMany({
      where: { userId, folderId: null },
      orderBy: { updatedAt: 'desc' },
    }),
    prisma.folder.findMany({
      where: { userId, parentId: null },
      orderBy: { name: 'asc' },
      include: { _count: { select: { scenes: true } } },
    }),
  ])

  return <SceneGrid scenes={scenes} folders={folders} currentFolderId={null} />
}
