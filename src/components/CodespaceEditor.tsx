import React, { useMemo, useState } from 'react'
import {
  Eye,
  FileCode2,
  FilePlus2,
  Folder,
  FolderPlus,
  Play,
  Save,
  Terminal,
  Trash2,
  X,
} from 'lucide-react'
import { courseEnrollmentApi, type CodespaceNode, type RunCodeResponse } from '@/services/courseEnrollmentApi'
import { Button } from '@/components/ui/Button'

interface CodespaceEditorProps {
  nodes: CodespaceNode[]
  onChange?: (next: CodespaceNode[]) => void
  onSave?: () => void
  saving?: boolean
  readOnly?: boolean
}

function getLangLabel(path: string): string {
  const ext = path.split('.').pop()?.toLowerCase()
  switch (ext) {
    case 'java': return 'Java'
    case 'py': return 'Python'
    case 'js': case 'jsx': return 'JavaScript'
    case 'ts': case 'tsx': return 'TypeScript'
    case 'html': return 'HTML'
    case 'css': return 'CSS'
    case 'sql': return 'SQL'
    case 'json': return 'JSON'
    case 'md': return 'Markdown'
    default: return 'Text'
  }
}

export function CodespaceEditor({
  nodes,
  onChange,
  onSave,
  saving = false,
  readOnly = false,
}: CodespaceEditorProps) {
  const files = useMemo(
    () => [...nodes].filter((n) => n.type === 'file').sort((a, b) => a.path.localeCompare(b.path)),
    [nodes]
  )
  const sortedNodes = useMemo(
    () =>
      [...nodes].sort((a, b) => {
        if (a.path === b.path) return 0
        if (a.type !== b.type && a.path.startsWith(b.path + '/')) return 1
        if (a.type !== b.type && b.path.startsWith(a.path + '/')) return -1
        return a.path.localeCompare(b.path)
      }),
    [nodes]
  )

  const [selectedId, setSelectedId] = useState<string | null>(files[0]?.id ?? null)
  const [newPath, setNewPath] = useState('')
  const [addingKind, setAddingKind] = useState<'file' | 'folder' | null>(null)
  const [showPreview, setShowPreview] = useState(false)
  const [running, setRunning] = useState(false)
  const [runResult, setRunResult] = useState<RunCodeResponse | null>(null)

  const activeFile = files.find((f) => f.id === selectedId) || files[0] || null

  const canRunWithBackend =
    activeFile && /\.(java|py|js|mjs)$/i.test(activeFile.path) ||
    files.some((f) => /\.(java|py|js|mjs)$/i.test(f.path))

  const handleRunCodespace = async () => {
    if (isHtml && !files.some((f) => /\.(java|py|js|mjs)$/i.test(f.path))) {
      setShowPreview(true)
      return
    }
    setRunning(true)
    setShowPreview(false)
    try {
      const res = await courseEnrollmentApi.runCode({
        entryFile: activeFile?.path,
        files: nodes.map((n) => ({ path: n.path, type: n.type, content: n.content })),
      })
      setRunResult(res)
    } catch (err: any) {
      setRunResult({
        success: false,
        exitCode: -1,
        language: getLangLabel(activeFile?.path || ''),
        stdout: '',
        stderr: err.message || 'Failed to execute project code.',
        durationMs: 0,
      })
    } finally {
      setRunning(false)
    }
  }

  const updateContent = (content: string) => {
    if (readOnly || !onChange || !activeFile) return
    onChange(nodes.map((n) => (n.id === activeFile.id ? { ...n, content } : n)))
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab' && !readOnly && activeFile) {
      e.preventDefault()
      const target = e.currentTarget
      const start = target.selectionStart
      const end = target.selectionEnd
      const next = activeFile.content.substring(0, start) + '  ' + activeFile.content.substring(end)
      updateContent(next)
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2
      })
    }
  }

  const handleAddNode = (e: React.FormEvent) => {
    e.preventDefault()
    if (!onChange || !addingKind) return
    const clean = newPath.trim().replace(/^\/+|\/+$/g, '').replace(/\\/g, '/')
    if (!clean) return
    if (nodes.some((n) => n.path.toLowerCase() === clean.toLowerCase())) {
      setNewPath('')
      setAddingKind(null)
      return
    }

    const added: CodespaceNode[] = []
    // Auto-create parent folders if user enters e.g. "src/components/App.jsx"
    const segments = clean.split('/')
    for (let i = 1; i < segments.length; i++) {
      const parentPath = segments.slice(0, i).join('/')
      if (!nodes.some((n) => n.path === parentPath) && !added.some((n) => n.path === parentPath)) {
        added.push({
          id: crypto.randomUUID(),
          path: parentPath,
          type: 'folder',
          content: '',
        })
      }
    }

    const created: CodespaceNode = {
      id: crypto.randomUUID(),
      path: clean,
      type: addingKind,
      content: addingKind === 'file' ? '' : '',
    }
    added.push(created)

    onChange([...nodes, ...added])
    if (addingKind === 'file') {
      setSelectedId(created.id)
    }
    setNewPath('')
    setAddingKind(null)
  }

  const handleDelete = (node: CodespaceNode) => {
    if (readOnly || !onChange) return
    const filtered = nodes.filter((n) =>
      node.type === 'folder'
        ? n.id !== node.id && !n.path.startsWith(node.path + '/')
        : n.id !== node.id
    )
    onChange(filtered)
    if (selectedId === node.id) {
      const nextFile = filtered.find((n) => n.type === 'file')
      setSelectedId(nextFile?.id ?? null)
    }
  }

  const isHtml = activeFile?.path.toLowerCase().endsWith('.html')

  return (
    <div className="rounded-xl border border-slate-300 dark:border-slate-700 overflow-hidden bg-slate-950 text-slate-100">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-slate-900 border-b border-slate-800 text-xs">
        <div className="flex items-center gap-2 font-mono text-slate-300">
          <FileCode2 className="w-4 h-4 text-teal-400" />
          <span>{readOnly ? 'Read-Only Codespace Snapshot' : 'Course Project Codespace'}</span>
          <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-slate-400">
            {files.length} file{files.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {!readOnly && (
            <>
              <button
                type="button"
                onClick={() => setAddingKind(addingKind === 'file' ? null : 'file')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              >
                <FilePlus2 className="w-3.5 h-3.5 text-teal-400" /> New File
              </button>
              <button
                type="button"
                onClick={() => setAddingKind(addingKind === 'folder' ? null : 'folder')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              >
                <FolderPlus className="w-3.5 h-3.5 text-amber-400" /> New Folder
              </button>
            </>
          )}
          {isHtml && (
            <button
              type="button"
              onClick={() => setShowPreview((p) => !p)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" /> {showPreview ? 'Code' : 'Preview'}
            </button>
          )}
          {(canRunWithBackend || isHtml) && (
            <button
              type="button"
              disabled={running}
              onClick={handleRunCodespace}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" /> {running ? 'Running...' : 'Run Project'}
            </button>
          )}
          {!readOnly && onSave && (
            <Button size="sm" onClick={onSave} disabled={saving} className="h-7 px-2.5 text-xs">
              <Save className="w-3.5 h-3.5 mr-1" /> {saving ? 'Saving...' : 'Save'}
            </Button>
          )}
        </div>
      </div>

      {/* Add File / Folder Inline Form */}
      {addingKind && !readOnly && (
        <form onSubmit={handleAddNode} className="flex items-center gap-2 px-3 py-2 bg-slate-900/90 border-b border-slate-800">
          <input
            type="text"
            autoFocus
            value={newPath}
            onChange={(e) => setNewPath(e.target.value)}
            placeholder={addingKind === 'file' ? 'e.g. src/Service.java or app.py' : 'e.g. src/models'}
            className="flex-1 px-2.5 py-1 text-xs font-mono rounded bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-teal-500"
          />
          <button type="submit" className="px-3 py-1 rounded bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold cursor-pointer">
            Create {addingKind}
          </button>
          <button
            type="button"
            onClick={() => {
              setAddingKind(null)
              setNewPath('')
            }}
            className="px-2 py-1 text-xs text-slate-400 hover:text-white cursor-pointer"
          >
            Cancel
          </button>
        </form>
      )}

      {/* Explorer + Editor Split */}
      <div className="grid grid-cols-1 md:grid-cols-12 min-h-[380px]">
        {/* File/Folder Explorer */}
        <div className="md:col-span-4 lg:col-span-3 border-b md:border-b-0 md:border-r border-slate-800 bg-slate-900/60 p-2 space-y-0.5 max-h-[460px] overflow-y-auto">
          <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Workspace Explorer
          </p>
          {sortedNodes.length === 0 ? (
            <p className="px-2 py-3 text-xs text-slate-500">Empty workspace. Add a file or folder.</p>
          ) : (
            sortedNodes.map((node) => {
              const depth = node.path.split('/').length - 1
              const name = node.path.split('/').pop() || node.path
              const isSelected = activeFile?.id === node.id
              return (
                <div
                  key={node.id}
                  style={{ paddingLeft: `${depth * 14 + 8}px` }}
                  className={`group flex items-center justify-between pr-2 py-1.5 rounded text-xs font-mono cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-teal-600/25 text-teal-300'
                      : 'text-slate-300 hover:bg-slate-800/80'
                  }`}
                  onClick={() => {
                    if (node.type === 'file') {
                      setSelectedId(node.id)
                      setShowPreview(false)
                    }
                  }}
                >
                  <span className="flex items-center gap-1.5 truncate">
                    {node.type === 'folder' ? (
                      <Folder className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    ) : (
                      <FileCode2 className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    )}
                    <span className="truncate">{name}</span>
                  </span>
                  {!readOnly && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDelete(node)
                      }}
                      title="Delete"
                      className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 p-0.5 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              )
            })
          )}
        </div>

        {/* Code Editor / HTML Preview */}
        <div className="md:col-span-8 lg:col-span-9 flex flex-col">
          {!activeFile ? (
            <div className="flex-1 flex items-center justify-center text-xs text-slate-500 p-6">
              Select a file from the explorer or click &ldquo;New File&rdquo; to start coding.
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900 border-b border-slate-800 text-[11px] font-mono text-slate-400">
                <span className="text-slate-200">{activeFile.path}</span>
                <span>
                  {getLangLabel(activeFile.path)} · {activeFile.content.split('\n').length} lines · {activeFile.content.length} chars
                </span>
              </div>

              {showPreview && isHtml ? (
                <iframe
                  title="HTML Preview"
                  sandbox="allow-scripts"
                  srcDoc={activeFile.content}
                  className="flex-1 w-full min-h-[340px] bg-white"
                />
              ) : (
                <textarea
                  value={activeFile.content}
                  onChange={(e) => updateContent(e.target.value)}
                  onKeyDown={handleKeyDown}
                  readOnly={readOnly}
                  spellCheck={false}
                  className="flex-1 w-full min-h-[360px] p-4 bg-slate-950 text-slate-100 font-mono text-xs sm:text-[13px] leading-6 resize-y focus:outline-none"
                />
              )}
            </>
          )}
        </div>
      </div>

      {/* Live Output Console */}
      {runResult && (
        <div className="border-t border-slate-800 bg-slate-950">
          <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900 border-b border-slate-800 text-[11px]">
            <div className="flex items-center gap-2 font-mono">
              <Terminal className="w-3.5 h-3.5 text-teal-400" />
              <span className="text-slate-200 font-semibold">Output Console</span>
              <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                runResult.success ? 'bg-emerald-600/20 text-emerald-300' : 'bg-rose-600/20 text-rose-300'
              }`}>
                {runResult.success ? `SUCCESS (exit 0)` : `ERROR (exit ${runResult.exitCode})`}
              </span>
              <span className="text-slate-400">{runResult.language} · {runResult.durationMs} ms</span>
            </div>
            <button
              type="button"
              onClick={() => setRunResult(null)}
              className="text-slate-400 hover:text-white cursor-pointer"
              title="Clear console"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <pre className="p-3 text-xs font-mono whitespace-pre-wrap max-h-56 overflow-y-auto">
            {runResult.stdout && <span className="text-emerald-300">{runResult.stdout}</span>}
            {runResult.stderr && <span className="text-rose-300">{runResult.stderr}</span>}
            {!runResult.stdout && !runResult.stderr && (
              <span className="text-slate-500">(Program finished with no output)</span>
            )}
          </pre>
        </div>
      )}
    </div>
  )
}
