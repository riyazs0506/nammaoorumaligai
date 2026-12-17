import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { MapPin, Pencil, Plus, Star, Trash2 } from 'lucide-react'
import Button from '../../components/ui/Button.jsx'
import { EmptyState, Field } from '../../components/ui/Bits.jsx'
import { Modal } from '../../components/ui/Overlay.jsx'
import { useAuthStore, useCurrentUser } from '../../stores/authStore.js'

const schema = z.object({
  label: z.string().trim().min(1, 'Give this address a label.'),
  name: z.string().trim().min(2, 'Enter the recipient’s name.'),
  phone: z.string().trim().refine((v) => /^[6-9]\d{9}$/.test(v.replace(/\s/g, '')), 'Enter a 10-digit mobile number.'),
  line1: z.string().trim().min(4, 'Enter house / street.'),
  line2: z.string().trim().optional(),
  city: z.string().trim().min(2, 'Enter the city.'),
  state: z.string().trim().min(2, 'Enter the state.'),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, 'Enter a valid 6-digit PIN code.'),
  isDefault: z.boolean().optional(),
})

function AddressForm({ initial, onSave }) {
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues: initial })
  const e = (k) => errors[k]?.message
  return (
    <form noValidate onSubmit={handleSubmit(onSave)} className="grid gap-4 sm:grid-cols-2">
      <Field label="Label" error={e('label')} required hint="e.g. Home, Amma’s house"><input className="field" {...register('label')} /></Field>
      <Field label="Recipient name" error={e('name')} required><input className="field" autoComplete="name" {...register('name')} /></Field>
      <Field label="Mobile" error={e('phone')} required><input className="field" type="tel" {...register('phone')} /></Field>
      <Field label="PIN code" error={e('pincode')} required><input className="field" inputMode="numeric" maxLength={6} {...register('pincode')} /></Field>
      <Field label="House / street" error={e('line1')} required className="sm:col-span-2"><input className="field" {...register('line1')} /></Field>
      <Field label="Area / landmark" className="sm:col-span-2"><input className="field" {...register('line2')} /></Field>
      <Field label="City" error={e('city')} required><input className="field" {...register('city')} /></Field>
      <Field label="State" error={e('state')} required><input className="field" {...register('state')} /></Field>
      <label className="flex items-center gap-2 text-sm text-muted sm:col-span-2"><input type="checkbox" className="accent-[#34513B]" {...register('isDefault')} />Make this my default address</label>
      <Button type="submit" size="lg" className="sm:col-span-2">Save address</Button>
    </form>
  )
}

export default function Addresses() {
  const user = useCurrentUser()
  const saveAddress = useAuthStore((s) => s.saveAddress)
  const removeAddress = useAuthStore((s) => s.removeAddress)
  const setDefault = useAuthStore((s) => s.setDefaultAddress)
  const [editing, setEditing] = useState(null) // null | {} (new) | address

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl">Saved addresses</h2>
        <Button onClick={() => setEditing({ state: 'Tamil Nadu', name: user.name, phone: user.phone?.replace(/\s/g, '') })}><Plus className="h-4 w-4" />Add address</Button>
      </div>
      {user.addresses.length === 0 ? (
        <EmptyState icon={MapPin} title="No saved addresses" body="Add one to speed up checkout." />
      ) : (
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {user.addresses.map((a) => (
            <li key={a.id} className="flex flex-col rounded-2xl bg-ivory p-5 shadow-[var(--shadow-inner-line)]">
              <p className="flex items-center gap-2 font-semibold text-deep">{a.label}{a.isDefault && <span className="rounded-full bg-sage-soft px-2 py-0.5 text-xs">Default</span>}</p>
              <address className="mt-2 flex-1 text-sm not-italic leading-relaxed text-muted">{a.name}<br />{a.line1}{a.line2 && `, ${a.line2}`}<br />{a.city}, {a.state} – {a.pincode}<br />{a.phone}</address>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => setEditing(a)}><Pencil className="h-3.5 w-3.5" />Edit</Button>
                {!a.isDefault && <Button size="sm" variant="ghost" onClick={() => { setDefault(a.id); toast('Default address updated') }}><Star className="h-3.5 w-3.5" />Make default</Button>}
                <Button size="sm" variant="ghost" className="text-terracotta-deep" onClick={() => { removeAddress(a.id); toast('Address removed') }}><Trash2 className="h-3.5 w-3.5" />Remove</Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Modal open={!!editing} onClose={() => setEditing(null)} labelledBy="addr-modal-title">
        <div className="p-7 sm:p-9">
          <h2 id="addr-modal-title" className="font-display text-2xl">{editing?.id ? 'Edit address' : 'New address'}</h2>
          <div className="mt-6">
            {editing && <AddressForm initial={editing} onSave={(d) => { saveAddress({ ...d, id: editing.id, phone: d.phone.replace(/\s/g, '') }); toast.success('Address saved'); setEditing(null) }} />}
          </div>
        </div>
      </Modal>
    </div>
  )
}
