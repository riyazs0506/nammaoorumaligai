import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { MapPin, Package } from 'lucide-react'
import Button from '../../components/ui/Button.jsx'
import { Field } from '../../components/ui/Bits.jsx'
import { useAuthStore, useCurrentUser } from '../../stores/authStore.js'
import { useOrderStore } from '../../stores/orderStore.js'
import { STATUS_LABELS } from '../../data/mockOrders.js'
import { formatDate, formatINR } from '../../utils/format.js'

const schema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.'),
  phone: z.string().trim().optional().refine((v) => !v || /^[6-9]\d{9}$/.test(v.replace(/\s/g, '')), 'Enter a 10-digit mobile number.'),
})

export default function Profile() {
  const user = useCurrentUser()
  const updateProfile = useAuthStore((s) => s.updateProfile)
  const orders = useOrderStore((s) => s.orders).filter((o) => o.customer.email === user.email)
  const { register, handleSubmit, formState: { errors, isDirty } } = useForm({ resolver: zodResolver(schema), values: { name: user.name, phone: user.phone } })
  const last = orders[0]
  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-ivory p-5 shadow-[var(--shadow-inner-line)]"><p className="text-sm text-muted">Orders</p><p className="mt-1 font-display text-3xl">{orders.length}</p></div>
        <div className="rounded-2xl bg-ivory p-5 shadow-[var(--shadow-inner-line)]"><p className="text-sm text-muted">Total spent (demo)</p><p className="mt-1 font-display text-3xl">{formatINR(orders.reduce((s, o) => s + o.totals.total, 0))}</p></div>
        <div className="rounded-2xl bg-ivory p-5 shadow-[var(--shadow-inner-line)]"><p className="text-sm text-muted">Saved addresses</p><p className="mt-1 font-display text-3xl">{user.addresses.length}</p></div>
      </div>
      {last && (
        <Link to={`/account/orders/${last.id}`} className="flex items-center gap-4 rounded-2xl bg-cream p-5 transition hover:bg-gold-soft">
          <Package className="h-6 w-6 text-forest" aria-hidden="true" />
          <span className="flex-1"><span className="block font-semibold text-deep">Latest order {last.id}</span><span className="text-sm text-muted">{formatDate(last.createdAt)} · {STATUS_LABELS[last.status]}</span></span>
          <span className="text-sm font-semibold underline underline-offset-4">View</span>
        </Link>
      )}
      <section aria-labelledby="profile-title" className="rounded-[1.8rem] bg-ivory p-6 shadow-[var(--shadow-inner-line)] md:p-8">
        <h2 id="profile-title" className="font-display text-2xl">Profile</h2>
        <form className="mt-6 grid gap-4 sm:grid-cols-2" noValidate onSubmit={handleSubmit((d) => { updateProfile({ name: d.name, phone: d.phone || '' }); toast.success('Profile updated') })}>
          <Field label="Full name" error={errors.name?.message} required><input className="field" {...register('name')} /></Field>
          <Field label="Mobile" error={errors.phone?.message}><input className="field" {...register('phone')} /></Field>
          <Field label="Email" hint="Email can’t be changed in the demo" className="sm:col-span-2"><input className="field" value={user.email} readOnly /></Field>
          <div className="flex flex-wrap gap-3 sm:col-span-2">
            <Button type="submit" disabled={!isDirty}>Save changes</Button>
            <Button to="/account/addresses" variant="outline"><MapPin className="h-4 w-4" />Manage addresses</Button>
          </div>
        </form>
      </section>
    </div>
  )
}
