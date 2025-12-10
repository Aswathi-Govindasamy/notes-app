import React from 'react'

export default function NoteModal({
  expandedNote,
  form,
  setForm,
  mode,
  setMode,
  onClose,
  onSaveEdit,
  onTogglePin,
  onArchive,
  onTrash,
  onDeletePermanent
}) {
  if (!expandedNote) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div onClick={onClose} className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-3xl p-6 transform transition-transform">
        <div className="flex gap-4">
          <div className="flex-1">
            <input value={form.title} onChange={(e)=>setForm(s=>({...s, title:e.target.value}))} className="w-full px-3 py-2 rounded-md border border-slate-200" />
            <textarea value={form.content} onChange={(e)=>setForm(s=>({...s, content:e.target.value}))} className="w-full mt-3 px-3 py-3 rounded-md border border-slate-200 min-h-[160px]" />
            <input value={form.tagsText} onChange={(e)=>setForm(s=>({...s, tagsText:e.target.value}))} placeholder="Tags (comma separated)" className="w-full mt-3 px-3 py-2 rounded-md border border-slate-200" />

            <div className="mt-4 flex items-center gap-3">
              {mode === 'view' && <button onClick={()=>setMode('edit')} className="px-3 py-2 rounded bg-yellow-500 text-white">Edit</button>}
              {mode === 'edit' && <button onClick={onSaveEdit} className="px-3 py-2 rounded bg-green-600 text-white">Save</button>}
              <button onClick={onClose} className="px-3 py-2 rounded border">Close</button>
            </div>
          </div>

          <div className="w-48 text-sm text-slate-600">
            <div className="mb-2 font-medium">Meta</div>
            <div className="text-xs text-slate-400">Updated</div>
            <div className="text-sm text-slate-700 mb-2">{new Date(expandedNote.updatedAt).toLocaleString()}</div>
            <div className="text-xs text-slate-400">Created</div>
            <div className="text-sm text-slate-700">{new Date(expandedNote.createdAt).toLocaleString()}</div>

            <div className="mt-4 flex flex-col gap-2">
              <button onClick={() => { onTogglePin(); }} className="px-2 py-2 rounded text-sm border hover:bg-slate-50">{expandedNote.pinned ? 'Unpin' : 'Pin'}</button>
              {!expandedNote.trashed && <button onClick={() => { onArchive(); }} className="px-2 py-2 rounded text-sm border hover:bg-slate-50">{expandedNote.archived ? 'Unarchive' : 'Archive'}</button>}
              {!expandedNote.trashed && <button onClick={() => { if (confirm('Move to trash?')) onTrash(); }} className="px-2 py-2 rounded text-sm text-red-600 border hover:bg-red-50">Move to Trash</button>}
              {expandedNote.trashed && <button onClick={() => { if (confirm('Delete permanently?')) onDeletePermanent(); }} className="px-2 py-2 rounded text-sm text-red-600 border hover:bg-red-50">Delete Permanently</button>}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
