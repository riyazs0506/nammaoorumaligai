import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import Seo from '../../components/seo/Seo.jsx'
import AuthShell from '../../components/layout/AuthShell.jsx'
import Button from '../../components/ui/Button.jsx'
import { Field } from '../../components/ui/Bits.jsx'
import { register as registerUser } from '../../services/authService.js'
import { useCurrentUser } from '../../stores/authStore.js'

const schema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.'),
  email: z.string().trim().email('Enter a valid email.'),
  phone: z.string().trim().optional().refine((v) => !v || /^[6-9]\d{9}$/.test(v.replace(/\s/g, '')), 'Enter a 10-digit mobile number.'),
  password: z.string().min(6, 'At least 6 characters.'),
  confirm: z.string(),
  terms: z.literal(true, { error: 'Please accept the terms.' }),
}).refine((d) => d.password === d.confirm, { path: ['confirm'], message: 'Passwords do not match.' })

export default function Register() {
  const [params] = useSearchParams()
  const r = params.get('redirect')
  const redirect = r && r.startsWith('/') && !r.startsWith('//') ? r : '/account'
  const navigate = useNavigate()
  const user = useCurrentUser()
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) })
  if (user) return <Navigate to={redirect} replace />
  const onSubmit = async ({ name, email, phone }) => {
    const res = await registerUser({ name, email, phone })
    if (res.error) return setError('email', { message: res.error.message })
    toast.success('Account created — vanakkam!')
    navigate(redirect, { replace: true })
  }
  return (
    <>
      <Seo title="Create an account" noindex />
      <AuthShell title="Create your account" titleTa="புதிய கணக்கு" intro="Save addresses, track orders and reorder in a tap.">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <Field label="Full name" error={errors.name?.message} required><input className="field" autoComplete="name" {...register('name')} /></Field>
          <Field label="Email" error={errors.email?.message} required><input type="email" className="field" autoComplete="email" {...register('email')} /></Field>
          <Field label="Mobile (optional)" error={errors.phone?.message}><input type="tel" className="field" autoComplete="tel-national" {...register('phone')} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Password" error={errors.password?.message} required><input type="password" className="field" autoComplete="new-password" {...register('password')} /></Field>
            <Field label="Confirm" error={errors.confirm?.message} required><input type="password" className="field" autoComplete="new-password" {...register('confirm')} /></Field>
          </div>
          <label className="flex items-start gap-2 text-sm text-muted"><input type="checkbox" className="mt-1 accent-[#34513B]" {...register('terms')} />I agree to the <Link to="/terms-and-conditions" className="underline">terms</Link> and <Link to="/privacy-policy" className="underline">privacy policy</Link>.</label>
          {errors.terms && <p className="text-sm text-terracotta-deep" role="alert">{errors.terms.message}</p>}
          <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>Create account</Button>
        </form>
        <p className="mt-6 text-sm text-muted">Already have an account? <Link to="/login" className="font-semibold text-deep underline underline-offset-4">Log in</Link></p>
      </AuthShell>
    </>
  )
}
