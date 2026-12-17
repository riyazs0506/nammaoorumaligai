import Seo from '../../components/seo/Seo.jsx'
import PageHeader from '../../components/layout/PageHeader.jsx'
import Button from '../../components/ui/Button.jsx'
import { Accordion } from '../../components/ui/Bits.jsx'
import { HOME_FAQS } from '../../components/home/HomeSections.jsx'
import { faqLd } from '../../utils/structuredData.js'

const GROUPS = [
  { title: 'Products', faqs: [
    ...HOME_FAQS.slice(0, 3),
    { q: 'What is Mannukattina Paruppu?', a: 'It is toor dal presented in the traditional clay-coated (mannukattina) style. Rinse it well until the water runs clear, then cook as usual.' },
    { q: 'What is the difference between Nattu Sakkarai and Karupatti?', a: 'Nattu Sakkarai is country sugar made from sugarcane; Karupatti is palm jaggery made from palm sap. Our journal has a full comparison.' },
  ] },
  { title: 'Orders & delivery', faqs: [
    HOME_FAQS[3],
    { q: 'How much is shipping?', a: 'Demo rules: free standard shipping above ₹799, otherwise ₹60. Express delivery is ₹120.' },
    { q: 'How do I track my order?', a: 'Use the Track Order page with the order ID shown after checkout. Demo orders are stored in your browser.' },
  ] },
  { title: 'Payments & account', faqs: [
    HOME_FAQS[4],
    { q: 'Do I need an account to order?', a: 'No — guest checkout is available. A demo account lets you save addresses and see past orders.' },
    { q: 'Which coupons can I try?', a: 'NAMMA10, WELCOME100, ERODE15 and FREESHIP are available in the demo.' },
  ] },
]

export default function Faq() {
  const all = GROUPS.flatMap((g) => g.faqs)
  const crumbs = [{ to: '/', label: 'Home' }, { to: '/faq', label: 'FAQ' }]
  return (
    <>
      <Seo title="Frequently Asked Questions" description="Answers about Erode turmeric, cold-pressed oils, millets, shipping, payments and orders at Namma Ooru Maligai." path="/faq" breadcrumbs={crumbs} jsonLd={faqLd(all)} />
      <PageHeader crumbs={crumbs} eyebrow="Good to know" title="Frequently Asked Questions" titleTa="அடிக்கடி கேட்கப்படும் கேள்விகள்" />
      <div className="container-x max-w-4xl space-y-14 py-14">
        {GROUPS.map((g) => (
          <section key={g.title} aria-labelledby={`faq-${g.title}`}>
            <h2 id={`faq-${g.title}`} className="display-md mb-4">{g.title}</h2>
            <Accordion items={g.faqs.map((f) => ({ title: f.q, content: f.a }))} defaultOpen={-1} />
          </section>
        ))}
        <div className="rounded-[1.8rem] bg-cream p-8 text-center">
          <p className="font-display text-2xl">Still have a question?</p>
          <Button to="/contact" className="mt-4">Contact us</Button>
        </div>
      </div>
    </>
  )
}
