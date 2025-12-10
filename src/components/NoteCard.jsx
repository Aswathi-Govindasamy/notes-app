import React from 'react'

export default function NoteCard({ note, view, onView, onEdit, onPin, onArchive, onTrash, onRestore, onDeletePermanent }) {
  return (
    <article className={`bg-white rounded-2xl p-4 shadow hover:shadow-lg transition-shadow border border-transparent hover:border-slate-100 relative ${note.pinned ? 'ring-1 ring-yellow-100' : ''}`}>
      <div className="flex items-start gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h3 className="text-base font-semibold text-slate-900">{note.title}</h3>
            {note.pinned && <span className="ml-auto inline-flex items-center gap-1 text-xs text-yellow-700 bg-yellow-50 px-2 py-0.5 rounded-full">📌 Pinned</span>}
          </div>

          <p className="mt-2 text-sm text-slate-600 line-clamp-3">{note.content || <span className="text-slate-400">(no content)</span>}</p>

          <div className="mt-3 flex gap-2 flex-wrap">
            {(note.tags||[]).map(tg => (
              <span key={tg} className="text-xs px-2 py-1 rounded-full bg-slate-100 text-slate-700">{tg}</span>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 text-slate-600 text-sm">
          <button onClick={onView} title="View" className="p-1 rounded hover:bg-slate-50">👁️</button>
          {view !== 'trash' && (
            <>
              <button onClick={onEdit} title="Edit" className="p-1 rounded hover:bg-slate-50">✏️</button>
              <button onClick={onPin} title="Pin/Unpin" className="p-1 rounded hover:bg-slate-50">{note.pinned ? '📌' : '📍'}</button>
            </>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
        <div>{new Date(note.updatedAt).toLocaleString()}</div>
        <div className="flex items-center gap-2">
          {view === 'notes' && (
            <>
              <button onClick={onArchive} className="px-2 py-1 rounded text-slate-600 hover:bg-slate-50">Archive</button>
              <button onClick={onTrash} className="px-2 py-1 rounded text-red-600 hover:bg-red-50">Delete</button>
            </>
          )}

          {view === 'archive' && (
            <>
              <button onClick={onRestore} className="px-2 py-1 rounded text-slate-600 hover:bg-slate-50">Restore</button>
              <button onClick={onTrash} className="px-2 py-1 rounded text-red-600 hover:bg-red-50">Move to Trash</button>
            </>
          )}

          {view === 'trash' && (
            <>
              <button onClick={onRestore} className="px-2 py-1 rounded text-slate-600 hover:bg-slate-50">Restore</button>
              <button onClick={() => { if (confirm('Delete permanently?')) onDeletePermanent() }} className="px-2 py-1 rounded text-red-600 hover:bg-red-50">Delete Permanently</button>
            </>
          )}
        </div>
      </div>
    </article>
  )
}
