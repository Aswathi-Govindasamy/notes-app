import React, { useEffect, useMemo, useState } from 'react'
import { nanoid } from 'nanoid'
import NoteCard from './components/NoteCard'
import NoteModal from './components/NoteModal'
import TagChips from './components/TagChips'

const STORAGE_KEY = 'notesAppData_v1'
const loadData = () => {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') } catch(e){ return [] }
}
const saveData = (notes) => {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(notes)) } catch(e){ console.error(e) }
}
const parseTags = (text) => text.split(',').map(t=>t.trim()).filter(Boolean).slice(0,6)

export default function NotesApp(){
  const [notes, setNotes] = useState(() => loadData())
  const [q, setQ] = useState('')
  const [activeTag, setActiveTag] = useState('')
  const [view, setView] = useState('notes') // notes | archive | trash
  const [expandedNote, setExpandedNote] = useState(null)
  const [form, setForm] = useState({ title:'', content:'', tagsText:'' })
  const [mode, setMode] = useState('create') // create | edit | view
  const [sortByPinnedFirst, setSortByPinnedFirst] = useState(true)

  useEffect(()=> saveData(notes), [notes])

  const allTags = useMemo(()=>{
    const s = new Set()
    notes.forEach(n => (n.tags||[]).forEach(t => s.add(t)))
    return Array.from(s).sort()
  }, [notes])

  const visibleNotes = useMemo(()=> notes
    .filter(n => view === 'archive' ? n.archived && !n.trashed : view === 'trash' ? n.trashed : !n.archived && !n.trashed)
    .filter(n => {
      if(!q) return true
      const s = q.toLowerCase()
      return n.title.toLowerCase().includes(s) || n.content.toLowerCase().includes(s)
    })
    .filter(n => activeTag ? (n.tags||[]).includes(activeTag) : true)
    .sort((a,b)=>{
      if(sortByPinnedFirst){
        if(a.pinned === b.pinned) return new Date(b.updatedAt)-new Date(a.updatedAt)
        return a.pinned ? -1:1
      }
      return new Date(b.updatedAt)-new Date(a.updatedAt)
    })
  , [notes,q,activeTag,view,sortByPinnedFirst])

  // CRUD handlers
  function createNote(e){
    e && e.preventDefault()
    if(!form.title.trim() && !form.content.trim()) return
    const newNote = {
      id: nanoid(),
      title: form.title.trim()||'Untitled',
      content: form.content.trim(),
      tags: parseTags(form.tagsText),
      pinned:false,
      archived:false,
      trashed:false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    setNotes(s => [newNote, ...s])
    setForm({ title:'', content:'', tagsText:'' })
  }

  function saveEdit(e){
    e && e.preventDefault()
    if(!expandedNote) return
    setNotes(arr => arr.map(n => n.id === expandedNote.id ? { ...n, title: form.title.trim()||'Untitled', content: form.content.trim(), tags: parseTags(form.tagsText), updatedAt: new Date().toISOString() } : n))
    setExpandedNote(null)
    setMode('create')
    setForm({ title:'', content:'', tagsText:'' })
  }

  function togglePin(id){ setNotes(arr => arr.map(n => n.id===id ? { ...n, pinned: !n.pinned, updatedAt: new Date().toISOString() } : n)) }
  function archiveNote(id){ setNotes(arr => arr.map(n => n.id===id ? { ...n, archived: !n.archived, updatedAt: new Date().toISOString() } : n)) }
  function moveToTrash(id){ setNotes(arr => arr.map(n => n.id===id ? { ...n, trashed: true, updatedAt: new Date().toISOString() } : n)) }
  function restoreFromTrash(id){ setNotes(arr => arr.map(n => n.id===id ? { ...n, trashed: false, updatedAt: new Date().toISOString() } : n)) }
  function deletePermanent(id){ setNotes(arr => arr.filter(n => n.id !== id)) }
  function restoreFromArchive(id){ setNotes(arr => arr.map(n => n.id===id ? { ...n, archived:false, updatedAt: new Date().toISOString() } : n)) }

  function openView(note){
    setExpandedNote(note)
    setMode('view')
    setForm({ title: note.title, content: note.content, tagsText: (note.tags||[]).join(', ') })
  }
  function openEdit(note){
    setExpandedNote(note)
    setMode('edit')
    setForm({ title: note.title, content: note.content, tagsText: (note.tags||[]).join(', ') })
  }
  function closeModal(){
    setExpandedNote(null)
    setMode('create')
    setForm({ title:'', content:'', tagsText:'' })
  }

  const count = visibleNotes.length

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white/60 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Notes</h1>
            <p className="mt-1 text-sm text-slate-500">Create, organize and find your notes quickly.</p>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative w-full md:w-80">
              <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400">🔎</span>
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search notes, titles, or content..."
                className="pl-10 pr-3 py-2 w-full rounded-lg border border-slate-200 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
            </div>

            <div className="hidden md:flex items-center gap-2 text-sm text-slate-600 bg-white p-1 rounded-lg shadow-sm">
              <button onClick={() => setView('notes')} className={`px-3 py-1 rounded-md ${view==='notes' ? 'bg-slate-50 shadow-inner' : 'hover:bg-slate-50'}`}>All</button>
              <button onClick={() => setView('archive')} className={`px-3 py-1 rounded-md ${view==='archive' ? 'bg-slate-50 shadow-inner' : 'hover:bg-slate-50'}`}>Archive</button>
              <button onClick={() => setView('trash')} className={`px-3 py-1 rounded-md ${view==='trash' ? 'bg-slate-50 shadow-inner' : 'hover:bg-slate-50'}`}>Trash</button>
            </div>
          </div>
        </div>

        {/* CREATE CARD */}
        <section className="sticky top-6 z-10">
          <div className="bg-white rounded-2xl p-4 md:p-5 shadow-md border border-slate-100">
            <form onSubmit={mode === 'create' ? createNote : saveEdit} className="grid grid-cols-1 md:grid-cols-6 gap-3 items-start">
              <div className="md:col-span-2">
                <input value={form.title} onChange={(e)=>setForm(s=>({...s, title:e.target.value}))} className="w-full px-3 py-2 rounded-md border border-slate-200" placeholder="Title" />
              </div>
              <div className="md:col-span-2">
                <input value={form.tagsText} onChange={(e)=>setForm(s=>({...s, tagsText:e.target.value}))} className="w-full px-3 py-2 rounded-md border border-slate-200" placeholder="Tags (comma separated)" />
              </div>
              <div className="md:col-span-2 flex items-center gap-3">
                <button type="submit" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white shadow hover:bg-blue-700">➕ <span>{mode==='create' ? 'Add Note' : 'Save'}</span></button>
                {mode === 'edit' && <button type="button" onClick={closeModal} className="px-3 py-2 rounded-md border">Cancel</button>}
                <label className="ml-auto inline-flex items-center gap-2 text-sm text-slate-600"><input type="checkbox" checked={sortByPinnedFirst} onChange={() => setSortByPinnedFirst(v => !v)} /> Pin-first</label>
              </div>

              <div className="md:col-span-6">
                <textarea value={form.content} onChange={(e)=>setForm(s=>({...s, content:e.target.value}))} placeholder="Write your note..." className="w-full mt-1 px-3 py-3 rounded-lg border border-slate-200 min-h-[88px]" />
              </div>
            </form>
          </div>
        </section>

        {/* TAG CHIPS */}
        <div className="mt-4">
          <TagChips allTags={allTags} activeTag={activeTag} setActiveTag={setActiveTag} />
        </div>

        {/* HEADER */}
        <div className="mt-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-800">{view==='notes' ? 'Notes' : view==='archive' ? 'Archive' : 'Trash'} <span className="text-sm text-slate-500">({count})</span></h2>
          <div className="text-sm text-slate-500">Showing {count} • Tags: {allTags.length}</div>
        </div>

        {/* GRID */}
        <section className="mt-4">
          {visibleNotes.length === 0 ? (
            <div className="p-8 text-center text-slate-500 bg-white rounded-xl shadow-sm border border-slate-100">No notes — create one above ✨</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-3">
              {visibleNotes.map(note => (
                <NoteCard
                  key={note.id}
                  note={note}
                  view={view}
                  onView={() => openView(note)}
                  onEdit={() => openEdit(note)}
                  onPin={() => togglePin(note.id)}
                  onArchive={() => archiveNote(note.id)}
                  onTrash={() => moveToTrash(note.id)}
                  onRestore={() => { view === 'trash' ? restoreFromTrash(note.id) : restoreFromArchive(note.id) }}
                  onDeletePermanent={() => deletePermanent(note.id)}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* MODAL */}
      <NoteModal
        expandedNote={expandedNote}
        form={form}
        setForm={setForm}
        mode={mode}
        setMode={setMode}
        onClose={closeModal}
        onSaveEdit={saveEdit}
        onTogglePin={() => expandedNote && togglePin(expandedNote.id)}
        onArchive={() => expandedNote && archiveNote(expandedNote.id)}
        onTrash={() => expandedNote && moveToTrash(expandedNote.id)}
        onDeletePermanent={() => expandedNote && deletePermanent(expandedNote.id)}
      />
    </div>
  )
}
