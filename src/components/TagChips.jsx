import React from 'react'

export default function TagChips({ allTags, activeTag, setActiveTag }) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <button onClick={() => setActiveTag('')} className={`px-3 py-1 rounded-full text-sm ${activeTag === '' ? 'bg-blue-600 text-white shadow' : 'bg-white border border-slate-100 hover:bg-slate-50'}`}>All</button>
      {allTags.map(t => (
        <button key={t} onClick={() => setActiveTag(cur => cur === t ? '' : t)} className={`px-3 py-1 rounded-full text-sm ${activeTag === t ? 'bg-blue-600 text-white shadow' : 'bg-white border border-slate-100 hover:bg-slate-50'}`}>{t}</button>
      ))}
    </div>
  )
}
