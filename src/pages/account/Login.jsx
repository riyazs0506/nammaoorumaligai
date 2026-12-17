import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import Seo from '../../components/seo/Seo.jsx'
import AuthShell from '../../components/layout/AuthShell.jsx'
import Button from '../../components/ui/Button.jsx'
import { Field } from '../../components/ui/Bits.jsx'
import { login } from '../../services/authService.js'
import { useCurrentUser, DEMO_ACCOUNT_EMAIL } from '../../stores/authStore.js'

const schema = z.object({ email: z.string().trim().email('Enter a valid email.'), password: z.string().min(6, 'At least 6 characters.') })
const safe = (to) => (to && to.startsWith('/') && !to.startsWith('//') ? to : '/account')

export default function Login() {
  const [params] = useSearchParams()
  const redirect = safe(params.get('redirect'))
  const navigate = useNavigate()
  const user = useCurrentUser()
  const { register, handleSubmit, setValue, setError, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) })
  if (user) return <Navigate to={redirect} replace />

  const onSubmit = async (data) => {
    const r = await login(data)
    if (r.error) return setError('email', { message: r.error.message })
    toast.success(`Welcome back, ${r.data.name.split(' ')[0]}`)
    navigate(redirect, { replace: true })
  }
  return (
    <>
      <Seo title="Log in" noindex />
      <AuthShell title="Welcome back" titleTa="மீண்டும் வருக" intro="Log in to see your orders and saved addresses.">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <Field label="Email" error={errors.email?.message} required><input type="email" className="field" autoComplete="email" {...register('email')} /></Field>
          <Field label="Password" error={errors.password?.message} required><input type="password" className="field" autoComplete="current-password" {...register('password')} /></Field>
          <div className="text-right text-sm"><Link to="/forgot-password" className="underline underline-offset-4">Forgot password?</Link></div>
          <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>Log in</Button>
          <Button variant="outline" size="lg" className="w-full" onClick={() => { setValue('email', DEMO_ACCOUNT_EMAIL); setValue('password', 'demo-only'); handleSubmit(onSubmit)() }}>Use the demo account</Button>
        </form>
        <p className="mt-6 text-sm text-muted">New here? <Link to={`/register${params.get('redirect') ? `?redirect=${encodeURIComponent(redirect)}` : ''}`} className="font-semibold text-deep underline underline-offset-4">Create an account</Link></p>
      </AuthShell>
    </>
  )
}
