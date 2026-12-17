import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PackageSearch } from 'lucide-react'
import Seo from '../../components/seo/Seo.jsx'
import Button from '../../components/ui/Button.jsx'
import { DemoNotice, Field } from '../../components/ui/Bits.jsx'
import OrderTimeline from '../../components/checkout/OrderTimeline.jsx'
import OrderSummary from '../../components/checkout/OrderSummary.jsx'
import { getOrder } from '../../services/orderService.js'
import { useOrderStore } from '../../stores/orderStore.js'
import { useHydrated } from '../../stores/hydration.js'
import { STATUS_LABELS } from '../../data/mockOrders.js'
import { formatDate } from '../../utils/format.js'

export default function TrackOrder() {
  const [params, setParams] = useSearchParams()
  const [id, setId] = useState(params.get('id') || '')
  const [contact, setContact] = useState('')
  const [state, setState] = useState({ loading: false, order: null, error: '' })
  const hydrated = useHydrated()
  // select the stable array, derive outside: a selector returning a new array re-renders forever
  const recent = useOrderStore((s) => s.orders).filter((o) => !o.seeded).slice(0, 3)
  // keep a looked-up order live when the admin changes its status
  const live = useOrderStore((s) => (state.order ? s.orders.find((o) => o.id === state.order.id) : null))

  const lookup = async (orderId, contactValue, requireContact = true) => {
    setState({ loading: true, order: null, error: '' })
    const r = await getOrder(orderId)
    if (r.error) return setState({ loading: false, order: null, error: r.error.message })
    const c = contactValue.trim().toLowerCase().replace(/\s/g, '')
    if (requireContact && c && c !== r.data.customer.email.toLowerCase() && c !== r.data.customer.phone.replace(/\s/g, '')) {
      return setState({ loading: false, order: null, error: 'The email or phone does not match this order.' })
    }
    setState({ loading: false, order: r.data, error: '' })
    setParams({ id: r.data.id }, { replace: true })
  }

  useEffect(() => {
    const q = params.get('id')
    if (q && hydrated && !state.order) lookup(q, '', false)
  }, [hydrated]) // eslint-disable-line react-hooks/exhaustive-deps

  const order = live || state.order
  return (
    <>
      <Seo title="Track Your Order" description="Track a Namma Ooru Maligai order with your order ID." path="/track-order" noindex />
      <div className="container-x grid gap-10 py-12 md:py-16 lg:grid-cols-[400px_1fr]">
        <div>
          <p className="eyebrow">Order status</p>
          <h1 className="display-md mt-2">Track your order</h1>
          <p className="tamil mt-1 text-earth" lang="ta">உங்கள் ஆர்டரைக் கண்காணிக்கவும்</p>
          <form className="mt-8 space-y-4" onSubmit={(e) => { e.preventDefault(); if (id.trim()) lookup(id, contact) }}>
            <Field label="Order ID" required hint="e.g. NOM-240108"><input className="field font-mono uppercase" value={id} onChange={(e) => setId(e.target.value)} /></Field>
            <Field label="Email or phone used at checkout" hint="Optional in this demo"><input className="field" value={contact} onChange={(e) => setContact(e.target.value)} /></Field>
            <Button type="submit" size="lg" className="w-full" loading={state.loading}>Track order</Button>
            {state.error && <p className="text-sm text-terracotta-deep" role="alert">{state.error}</p>}
          </form>
          {recent.length > 0 && (
            <div className="mt-8">
              <p className="text-sm font-semibold text-deep">Your recent orders in this browser</p>
              <ul className="mt-2 space-y-1 text-sm">{recent.map((o) => <li key={o.id}><button type="button" className="font-mono text-forest underline" onClick={() => { setId(o.id); lookup(o.id, '', false) }}>{o.id}</button> <span className="text-muted">· {STATUS_LABELS[o.status]}</span></li>)}</ul>
            </div>
          )}
          <DemoNotice className="mt-8">Orders live in this browser’s storage. Status changes come from the demo admin dashboard.</DemoNotice>
        </div>
        <div aria-live="polite">
          {order ? (
            <section className="space-y-8 rounded-[1.8rem] bg-ivory p-6 shadow-[var(--shadow-inner-line)] md:p-8">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-sm text-muted">Order <span className="font-mono text-deep">{order.id}</span> · placed {formatDate(order.createdAt)}</p>
                  <h2 className="mt-1 font-display text-3xl">{STATUS_LABELS[order.status]}</h2>
                </div>
                <Link to="/account/orders" className="text-sm font-semibold underline underline-offset-4">My orders</Link>
              </div>
              <OrderTimeline order={order} />
              <OrderSummary items={order.items} totals={order.totals} />
            </section>
          ) : (
            <div className="grid h-full min-h-[320px] place-items-center rounded-[1.8rem] border border-dashed border-line p-10 text-center">
              <div><PackageSearch className="mx-auto h-10 w-10 text-gold" aria-hidden="true" /><p className="mt-4 text-muted">Enter your order ID to see where your groceries are.</p></div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
