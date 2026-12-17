import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { MailCheck } from 'lucide-react'
import Seo from '../../components/seo/Seo.jsx'
import AuthShell from '../../components/layout/AuthShell.jsx'
import Button from '../../components/ui/Button.jsx'
import { Field } from '../../components/ui/Bits.jsx'
import { requestPasswordReset } from '../../services/authService.js'

const schema = z.object({ email: z.string().trim().email('Enter a valid email.') })

export default function ForgotPassword() {
  const [sent, setSent] = useState(null)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) })
  return (
    <>
      <Seo title="Reset your password" noindex />
      <AuthShell title="Forgot your password?" intro="Enter your email and we’ll send a reset link.">
        {sent ? (
          <div className="rounded-2xl bg-sage-soft p-6" role="status">
            <MailCheck className="h-8 w-8 text-forest" aria-hidden="true" />
            <p className="mt-3 font-semibold text-deep">If an account exists for {sent}, a reset link is on its way.</p>
            <p className="mt-1 text-sm text-muted">Demo: no email is actually sent.</p>
            <Button to="/login" className="mt-5">Back to log in</Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit(async ({ email }) => { await requestPasswordReset(email); setSent(email) })} noValidate className="space-y-4">
            <Field label="Email" error={errors.email?.message} required><input type="email" className="field" autoComplete="email" {...register('email')} /></Field>
            <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>Send reset link</Button>
            <p className="text-sm text-muted"><Link to="/login" className="underline underline-offset-4">Back to log in</Link></p>
          </form>
        )}
      </AuthShell>
    </>
  )
}
