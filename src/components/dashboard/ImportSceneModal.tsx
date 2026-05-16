'use client'
import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Upload, X, FileText, CheckCircle, AlertCircle } from 'lucide-react'

interface Props {
  onClose: () => void
  folderId: string | null
}

export default function ImportSceneModal({ onClose, folderId }: Props) {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [content, setContent] = useState('')
  const [fileName, setFileName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function handleFile(file: File) {
    setFileName(file.name)
    if (!name) setName(file.name.replace('.scn', ''))
    const reader = new FileReader()
    reader.onload = e => setContent(e.target?.result as string)
    reader.readAsText(file)
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  async function handleImport() {
    if (!name.trim() || !content.trim()) return
    setLoading(true)
    setError('')

    const res = await fetch('/api/scenes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.trim(), description, content, folderId }),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.error + (data.details ? ': ' + data.details.join(', ') : ''))
      setLoading(false)
      return
    }

    router.refresh()
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 w-full max-w-lg">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-white">Szene importieren</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4">
          {/* Drop Zone */}
          <div
            onDrop={onDrop}
            onDragOver={e => e.preventDefault()}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-gray-700 hover:border-indigo-500 rounded-xl p-6 text-center cursor-pointer transition"
          >
            <input
              ref={inputRef}
              type="file"
              accept=".scn,.txt"
              className="hidden"
              onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])}
            />
            {fileName ? (
              <div className="flex items-center justify-center gap-2 text-green-400">
                <CheckCircle size={20} />
                <span className="text-sm font-medium">{fileName}</span>
              </div>
            ) : (
              <>
                <Upload size={24} className="text-gray-600 mx-auto mb-2" />
                <p className="text-sm text-gray-500">
                  .scn Datei hier ablegen oder <span className="text-indigo-400">auswählen</span>
                </p>
              </>
            )}
          </div>

          {/* Or paste content */}
          <div>
            <label className="text-sm text-gray-400 mb-1.5 flex items-center gap-1.5">
              <FileText size={13} /> Oder Inhalt einfügen
            </label>
            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              rows={4}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-white text-xs font-mono placeholder-gray-600 focus:outline-none focus:border-indigo-500 transition resize-none"
              placeholder="/ch/01/config/name &quot;Vocals&quot;&#10;/ch/01/mix/fader 0.75&#10;/ch/01/mix/on ON"
            />
          </div>

          <div>
            <label className="text-sm text-gray-400 mb-1.5 block">Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition"
              placeholder="z.B. Live Rock Band"
            />
          </div>

          <div>
            <label className="text-sm text-gray-400 mb-1.5 block">Beschreibung (optional)</label>
            <input
              type="text"
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition"
              placeholder="z.B. Standard-Setup für Rock-Konzerte"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg px-3 py-2.5 text-sm">
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              {error}
            </div>
          )}

          <div className="flex gap-2 pt-1">
            <button
              onClick={onClose}
              className="flex-1 bg-gray-800 hover:bg-gray-700 text-white rounded-lg py-2.5 text-sm transition"
            >
              Abbrechen
            </button>
            <button
              onClick={handleImport}
              disabled={!name.trim() || !content.trim() || loading}
              className="flex-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg py-2.5 text-sm font-medium transition"
            >
              {loading ? 'Importieren...' : 'Importieren'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
