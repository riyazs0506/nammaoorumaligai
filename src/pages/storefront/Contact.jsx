import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react'
import Seo from '../../components/seo/Seo.jsx'
import PageHeader from '../../components/layout/PageHeader.jsx'
import Button from '../../components/ui/Button.jsx'
import { DemoNotice, Field } from '../../components/ui/Bits.jsx'
import { BUSINESS } from '../../config/site.js'
import { mockLatency } from '../../services/apiClient.js'

const schema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.'),
  email: z.string().trim().email('Please enter a valid email.'),
  topic: z.enum(['order', 'product', 'wholesale', 'other']),
  message: z.string().trim().min(10, 'Please write at least 10 characters.').max(1000),
})

export default function Contact() {
  const [sent, setSent] = useState(false)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema), defaultValues: { topic: 'order' } })
  const crumbs = [{ to: '/', label: 'Home' }, { to: '/contact', label: 'Contact' }]
  const rows = [
    [MapPin, 'Address', `${BUSINESS.address} · Erode, Tamil Nadu`],
    [Phone, 'Phone', BUSINESS.phone],
    [Mail, 'Email', BUSINESS.email],
    [Clock, 'Hours', BUSINESS.hours],
  ]
  return (
    <>
      <Seo title="Contact Us" description="Get in touch with Namma Ooru Maligai, a traditional grocery store from Erode, Tamil Nadu." path="/contact" breadcrumbs={crumbs} />
      <PageHeader crumbs={crumbs} eyebrow="We’re listening" title="Contact Us" titleTa="எங்களைத் தொடர்பு கொள்ள" intro="Questions about an order, a product or bulk buying? Send us a note." />
      <div className="container-x grid gap-12 py-14 lg:grid-cols-[1fr_1.2fr]">
        <section aria-labelledby="details-title">
          <h2 id="details-title" className="font-display text-2xl">Store details</h2>
          <dl className="mt-6 space-y-5">
            {rows.map(([Icon, k, v]) => (
              <div key={k} className="flex gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gold-soft text-deep"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                <div><dt className="text-sm font-semibold text-deep">{k}</dt><dd className="text-muted">{v}</dd></div>
              </div>
            ))}
          </dl>
          <DemoNotice className="mt-8">Contact details are placeholders. Verified address, phone and email will be added before launch.</DemoNotice>
          <div className="mt-8 grid aspect-[16/10] place-items-center rounded-[1.6rem] border border-dashed border-line bg-ivory text-center text-sm text-muted">
            <p className="px-6"><MapPin className="mx-auto mb-2 h-6 w-6 text-gold" />Map will appear here once the store location is verified.</p>
          </div>
        </section>
        <section aria-labelledby="form-title" className="rounded-[1.8rem] bg-ivory p-6 shadow-[var(--shadow-inner-line)] md:p-10">
          <h2 id="form-title" className="font-display text-2xl">Send a message</h2>
          {sent ? (
            <div className="mt-8 text-center" role="status">
              <CheckCircle2 className="mx-auto h-12 w-12 text-forest" aria-hidden="true" />
              <p className="mt-4 font-display text-2xl">Nandri! Message received (demo).</p>
              <p className="mt-2 text-muted">Nothing was actually sent — this form is a demonstration.</p>
              <Button variant="outline" className="mt-6" onClick={() => setSent(false)}>Send another</Button>
            </div>
          ) : (
            <form className="mt-6 grid gap-4 sm:grid-cols-2" noValidate onSubmit={handleSubmit(async () => { await mockLatency(500); setSent(true) })}>
              <Field label="Name" error={errors.name?.message} required><input className="field" autoComplete="name" {...register('name')} /></Field>
              <Field label="Email" error={errors.email?.message} required><input type="email" className="field" autoComplete="email" {...register('email')} /></Field>
              <Field label="Topic" className="sm:col-span-2"><select className="field" {...register('topic')}><option value="order">An order</option><option value="product">A product</option><option value="wholesale">Bulk / wholesale</option><option value="other">Something else</option></select></Field>
              <Field label="Message" error={errors.message?.message} required className="sm:col-span-2"><textarea rows={5} className="field py-3" {...register('message')} /></Field>
              <Button type="submit" size="lg" loading={isSubmitting} className="sm:col-span-2">Send message</Button>
              <p className="text-xs text-muted sm:col-span-2">Demo form — your message is not stored or sent.</p>
            </form>
          )}
        </section>
      </div>
    </>
  )
}
