import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Dumbbell, Mail, Lock, User, Eye, EyeOff, ChevronRight, AlertCircle } from 'lucide-react'

export default function AuthPage() {
  const [searchParams] = useSearchParams()
  const [isSignUp, setIsSignUp] = useState(searchParams.get('tab') === 'signup')
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const { signIn, signUp, user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (user) navigate('/')
  }, [user])

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      if (isSignUp) {
        if (!form.name.trim()) { setError('Name is required'); setLoading(false); return }
        if (form.password.length < 6) { setError('Password must be at least 6 characters'); setLoading(false); return }
        await signUp(form.email, form.password, form.name, form.role)
        setSuccess('Account created! Please check your email to confirm, then sign in.')
        setIsSignUp(false)
        setForm(f => ({ ...f, password: '' }))
      } else {
        await signIn(form.email, form.password)
        navigate('/')
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-brand-500/20 border border-brand-500/30 rounded-2xl mb-4">
            <Dumbbell size={26} className="text-brand-500" />
          </div>
          <h1 className="font-display font-bold text-2xl text-white">
            {isSignUp ? 'Create Your Account' : 'Welcome Back'}
          </h1>
          <p className="text-gray-500 text-sm font-body mt-1">
            {isSignUp ? 'Join GymPass and start your fitness journey' : 'Sign in to access your account'}
          </p>
        </div>

        {/* Card */}
        <div className="card border border-dark-500 p-6 shadow-2xl">
          {/* Tab Toggle */}
          <div className="flex rounded-xl overflow-hidden border border-dark-500 mb-6 p-1 bg-dark-700">
            <button
              onClick={() => { setIsSignUp(false); setError(''); setSuccess('') }}
              className={`flex-1 py-2 text-sm font-display font-semibold rounded-lg transition-all ${!isSignUp ? 'bg-brand-500 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setIsSignUp(true); setError(''); setSuccess('') }}
              className={`flex-1 py-2 text-sm font-display font-semibold rounded-lg transition-all ${isSignUp ? 'bg-brand-500 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
            >
              Sign Up
            </button>
          </div>

          {error && (
            <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl px-4 py-3 mb-4 text-sm font-body">
              <AlertCircle size={15} className="flex-shrink-0" />
              {error}
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/20 text-green-400 rounded-xl px-4 py-3 mb-4 text-sm font-body">
              ✓ {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <div>
                <label className="label">Full Name</label>
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input
                    name="name"
                    type="text"
                    placeholder="Enter your name"
                    value={form.name}
                    onChange={handleChange}
                    className="input-field pl-10"
                    required
                  />
                </div>
              </div>
            )}

            <div>
              <label className="label">Email Address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                  className="input-field pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  name="password"
                  type={showPass ? 'text' : 'password'}
                  placeholder={isSignUp ? 'Min. 6 characters' : 'Enter your password'}
                  value={form.password}
                  onChange={handleChange}
                  className="input-field pl-10 pr-10"
                  required
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {isSignUp && (
              <div>
                <label className="label">Account Type</label>
                <div className="grid grid-cols-2 gap-3">
                  <button type="button" onClick={() => setForm(f => ({ ...f, role: 'user' }))}
                    className={`p-3 rounded-xl border-2 transition-all text-center ${form.role === 'user' ? 'border-brand-500 bg-brand-500/10' : 'border-dark-500 hover:border-dark-400'}`}>
                    <div className="font-display font-semibold text-sm text-white mb-0.5">Gym User</div>
                    <div className="text-xs text-gray-500 font-body">Find & book gyms</div>
                  </button>
                  <button type="button" onClick={() => setForm(f => ({ ...f, role: 'owner' }))}
                    className={`p-3 rounded-xl border-2 transition-all text-center ${form.role === 'owner' ? 'border-brand-500 bg-brand-500/10' : 'border-dark-500 hover:border-dark-400'}`}>
                    <div className="font-display font-semibold text-sm text-white mb-0.5">Gym Owner</div>
                    <div className="text-xs text-gray-500 font-body">List your gym</div>
                  </button>
                </div>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 mt-2">
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  {isSignUp ? 'Creating Account...' : 'Signing In...'}
                </span>
              ) : (
                <>
                  {isSignUp ? 'Create Account' : 'Sign In'}
                  <ChevronRight size={16} />
                </>
              )}
            </button>
          </form>

          {isSignUp && (
            <p className="text-center text-xs text-gray-600 font-body mt-4">
              By signing up, you agree to our terms of service.
            </p>
          )}
        </div>

        <p className="text-center text-gray-600 text-sm font-body mt-4">
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button onClick={() => { setIsSignUp(!isSignUp); setError(''); setSuccess('') }}
            className="text-brand-500 hover:text-brand-400 font-display font-semibold transition-colors">
            {isSignUp ? 'Sign In' : 'Sign Up'}
          </button>
        </p>
      </div>
    </div>
  )
}
