import Picture from '../ui/Picture.jsx'
import Logo from './Logo.jsx'
import { DemoNotice } from '../ui/Bits.jsx'

/** Split layout for login / register / forgot password. */
export default function AuthShell({ title, titleTa, intro, children }) {
  return (
    <div className="container-x grid gap-10 py-10 md:py-16 lg:grid-cols-2 lg:items-center">
      <div className="relative hidden aspect-[4/5] overflow-hidden rounded-[2.2rem] lg:block">
        <Picture base="/images/stock/cat-dal-bowls" alt="" widths={[400, 800, 1600]} sizes="45vw" width={1200} height={1500} className="absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-t from-deep/80 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-10 text-ivory">
          <Logo light compact />
          <p className="mt-4 font-display text-3xl text-ivory">From Our Soil to Your Kitchen.</p>
        </div>
      </div>
      <div className="mx-auto w-full max-w-md">
        <h1 className="display-md">{title}</h1>
        {titleTa && <p className="tamil mt-1 text-lg text-earth" lang="ta">{titleTa}</p>}
        {intro && <p className="mt-3 text-muted">{intro}</p>}
        <div className="mt-8">{children}</div>
        <DemoNotice className="mt-8">Demo authentication — passwords are checked for length only and are never stored. Don’t use a real password.</DemoNotice>
      </div>
    </div>
  )
}
