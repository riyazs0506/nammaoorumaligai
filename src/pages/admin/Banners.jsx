import { useState } from 'react'
import { toast } from 'sonner'
import { Trash2 } from 'lucide-react'
import Button from '../../components/ui/Button.jsx'
import { Field } from '../../components/ui/Bits.jsx'
import { AdminHeader, Panel, Table } from '../../components/admin/AdminUI.jsx'
import { useProductStore } from '../../stores/productStore.js'

export default function Banners() {
  const banners = useProductStore((s) => s.banners)
  const settings = useProductStore((s) => s.settings)
  const upsert = useProductStore((s) => s.upsertBanner)
  const del = useProductStore((s) => s.deleteBanner)
  const updateSettings = useProductStore((s) => s.updateSettings)
  const [f, setF] = useState({ title: '', subtitle: '', to: '/shop', active: true })
  const [ann, setAnn] = useState(settings.announcement)
  return (
    <div>
      <AdminHeader title="Homepage banners" desc="Promotional banners and the announcement bar." />
      <Panel title="Announcement bar" className="mb-6">
        <form className="flex flex-wrap gap-3" onSubmit={(e) => { e.preventDefault(); updateSettings({ announcement: ann }); toast.success('Announcement updated') }}>
          <label className="flex-1"><span className="sr-only">Announcement text</span><input className="field" value={ann} onChange={(e) => setAnn(e.target.value)} maxLength={140} /></label>
          <Button type="submit">Update</Button>
        </form>
      </Panel>
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Table caption="Banners" rows={banners} columns={[
          { key: 'title', label: 'Title', render: (b) => <span className="font-semibold text-deep">{b.title}</span> },
          { key: 'subtitle', label: 'Subtitle' },
          { key: 'to', label: 'Link', render: (b) => <span className="font-mono text-xs">{b.to}</span> },
          { key: 'active', label: 'Active', render: (b) => <input type="checkbox" checked={b.active} onChange={(e) => upsert({ ...b, active: e.target.checked })} className="accent-[#34513B]" aria-label={`${b.title} active`} /> },
          { key: 'del', label: <span className="sr-only">Delete</span>, align: 'right', render: (b) => <button type="button" onClick={() => del(b.id)} className="grid h-8 w-8 place-items-center rounded-lg text-terracotta-deep hover:bg-cream" aria-label={`Delete ${b.title}`}><Trash2 className="h-4 w-4" /></button> },
        ]} />
        <Panel title="Add banner">
          <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); if (!f.to.startsWith('/')) return toast.error('Link must be an internal path, e.g. /shop'); upsert(f); toast.success('Banner added'); setF({ title: '', subtitle: '', to: '/shop', active: true }) }}>
            <Field label="Title"><input className="field" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} required /></Field>
            <Field label="Subtitle"><input className="field" value={f.subtitle} onChange={(e) => setF({ ...f, subtitle: e.target.value })} /></Field>
            <Field label="Link (internal path)"><input className="field font-mono" value={f.to} onChange={(e) => setF({ ...f, to: e.target.value })} required /></Field>
            <Button type="submit">Add banner</Button>
          </form>
        </Panel>
      </div>
    </div>
  )
}
