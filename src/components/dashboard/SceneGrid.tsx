'use client'
import { useState } from 'react'
import { Folder, Music2, MoreHorizontal, Download, Trash2, FolderOpen, Cpu } from 'lucide-react'
import Link from 'next/link'
import NewFolderModal from './NewFolderModal'
import ImportSceneModal from './ImportSceneModal'

interface SceneItem {
  id: string
  name: string
  description: string | null
  aiGenerated: boolean
  updatedAt: Date
  tags: string[]
}

interface FolderItem {
  id: string
  name: string
  color: string | null
  _count: { scenes: number }
}

interface Props {
  scenes: SceneItem[]
  folders: FolderItem[]
  currentFolderId: string | null
}

export default function SceneGrid({ scenes, folders, currentFolderId }: Props) {
  const [showNewFolder, setShowNewFolder] = useState(false)
  const [showImport, setShowImport] = useState(false)

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Szenen</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {scenes.length} Szene{scenes.length !== 1 ? 'n' : ''} · {folders.length} Ordner
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowImport(true)}
            className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-white text-sm rounded-lg px-3 py-2 transition"
          >
            <Download size={15} />
            Importieren
          </button>
          <button
            onClick={() => setShowNewFolder(true)}
            className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-white text-sm rounded-lg px-3 py-2 transition"
          >
            <Folder size={15} />
            Ordner
          </button>
          <Link
            href="/dashboard/ai"
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm rounded-lg px-3 py-2 transition"
          >
            <Cpu size={15} />
            KI-Szene erstellen
          </Link>
        </div>
      </div>

      {/* Folders */}
      {folders.length > 0 && (
        <div className="mb-6">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Ordner</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {folders.map(folder => (
              <Link
                key={folder.id}
                href={`/dashboard/folders/${folder.id}`}
                className="flex items-center gap-3 bg-gray-900 hover:bg-gray-800 border border-gray-800 rounded-xl p-3.5 transition group"
              >
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: (folder.color || '#6366f1') + '33' }}
                >
                  <FolderOpen size={18} style={{ color: folder.color || '#6366f1' }} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white truncate">{folder.name}</p>
                  <p className="text-xs text-gray-500">{folder._count.scenes} Szene{folder._count.scenes !== 1 ? 'n' : ''}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Scenes */}
      <div>
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
          {currentFolderId ? 'Szenen in diesem Ordner' : 'Szenen (ohne Ordner)'}
        </h2>

        {scenes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Music2 size={40} className="text-gray-700 mb-3" />
            <p className="text-gray-500 text-sm">Noch keine Szenen hier</p>
            <p className="text-gray-600 text-xs mt-1">Importiere eine .scn Datei oder lass die KI eine erstellen</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {scenes.map(scene => (
              <SceneCard key={scene.id} scene={scene} />
            ))}
          </div>
        )}
      </div>

      {showNewFolder && <NewFolderModal onClose={() => setShowNewFolder(false)} parentId={currentFolderId} />}
      {showImport && <ImportSceneModal onClose={() => setShowImport(false)} folderId={currentFolderId} />}
    </div>
  )
}

function SceneCard({ scene }: { scene: SceneItem }) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 hover:border-gray-700 transition group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600/20 flex items-center justify-center">
            <Music2 size={15} className="text-indigo-400" />
          </div>
          <div>
            <p className="text-sm font-medium text-white">{scene.name}</p>
            {scene.aiGenerated && (
              <span className="text-xs text-indigo-400 flex items-center gap-1">
                <Cpu size={10} /> KI-generiert
              </span>
            )}
          </div>
        </div>
        <button className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-white transition p-1 rounded">
          <MoreHorizontal size={15} />
        </button>
      </div>

      {scene.description && (
        <p className="text-xs text-gray-500 mb-3 line-clamp-2">{scene.description}</p>
      )}

      {scene.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {scene.tags.slice(0, 3).map(tag => (
            <span key={tag} className="text-xs bg-gray-800 text-gray-400 rounded px-2 py-0.5">{tag}</span>
          ))}
        </div>
      )}

      <p className="text-xs text-gray-600">
        {new Date(scene.updatedAt).toLocaleDateString('de-DE')}
      </p>
    </div>
  )
}
