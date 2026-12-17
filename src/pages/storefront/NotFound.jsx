import Seo from '../../components/seo/Seo.jsx'
import Button from '../../components/ui/Button.jsx'
import Picture from '../../components/ui/Picture.jsx'

export default function NotFound() {
  return (
    <>
      <Seo title="Page not found" description="This page could not be found." noindex />
      <section className="container-x grid min-h-[70vh] items-center gap-12 py-16 lg:grid-cols-2">
        <div>
          <p className="eyebrow">Error 404</p>
          <h1 className="display-lg mt-3">This shelf is empty.</h1>
          <p className="tamil mt-2 text-xl text-earth" lang="ta">இந்தப் பக்கம் கிடைக்கவில்லை</p>
          <p className="mt-5 max-w-md text-lg text-muted">The page you’re looking for has moved or never existed. Let’s get you back to the maligai.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button to="/" size="lg">Back to home</Button>
            <Button to="/shop" variant="outline" size="lg">Shop all products</Button>
          </div>
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-md">
          <div className="absolute inset-[8%] rounded-full bg-gold-soft" aria-hidden="true" />
          <Picture base="/images/products/toor-dal/pack" widths={[240, 480]} sizes="320px" width={320} height={450} alt="" className="absolute inset-[15%] animate-float" imgClassName="object-contain" />
        </div>
      </section>
    </>
  )
}
