import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import Button from '../../components/ui/Button.jsx'
import { DemoNotice, Field } from '../../components/ui/Bits.jsx'
import { AdminHeader, Panel } from '../../components/admin/AdminUI.jsx'
import { useProductStore } from '../../stores/productStore.js'
import { SITE, BUSINESS } from '../../config/site.js'

export default function Settings() {
  const settings = useProductStore((s) => s.settings)
  const update = useProductStore((s) => s.updateSettings)
  const { register, handleSubmit, formState: { isDirty } } = useForm({ values: settings })
  const save = (d) => {
    update({ ...d, freeShippingThreshold: +d.freeShippingThreshold, standardShippingFee: +d.standardShippingFee, expressShippingFee: +d.expressShippingFee, codFee: +d.codFee, lowStockThreshold: +d.lowStockThreshold })
    toast.success('Settings saved')
  }
  return (
    <div>
      <AdminHeader title="Settings" />
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Shipping & fees">
          <form onSubmit={handleSubmit(save)} className="grid gap-4 sm:grid-cols-2">
            <Field label="Free shipping above ₹"><input type="number" min={0} className="field" {...register('freeShippingThreshold')} /></Field>
            <Field label="Standard shipping ₹"><input type="number" min={0} className="field" {...register('standardShippingFee')} /></Field>
            <Field label="Express shipping ₹"><input type="number" min={0} className="field" {...register('expressShippingFee')} /></Field>
            <Field label="COD fee ₹"><input type="number" min={0} className="field" {...register('codFee')} /></Field>
            <Field label="Low-stock threshold"><input type="number" min={0} className="field" {...register('lowStockThreshold')} /></Field>
            <Field label="Announcement" className="sm:col-span-2"><input className="field" {...register('announcement')} /></Field>
            <Button type="submit" disabled={!isDirty} className="sm:col-span-2">Save settings</Button>
          </form>
        </Panel>
        <Panel title="Environment (read-only)">
          <dl className="grid gap-3 text-sm">
            {[['App mode', SITE.mode], ['Site URL', SITE.url], ['API base URL', `${SITE.apiBaseUrl} (not connected in demo)`], ['Search indexing', SITE.enableIndexing ? 'Enabled' : 'Disabled (noindex)'], ['GA4', SITE.ga4Id || 'Not configured'], ['Business details verified', BUSINESS.verified ? 'Yes' : 'No — placeholders shown']].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-line pb-2"><dt className="text-muted">{k}</dt><dd className="text-right font-medium text-deep">{v}</dd></div>
            ))}
          </dl>
          <DemoNotice className="mt-4">Environment values come from VITE_* variables at build time (see .env.example).</DemoNotice>
        </Panel>
      </div>
    </div>
  )
}
