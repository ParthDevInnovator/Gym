import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { Plus, Dumbbell, MapPin, IndianRupee, FileText, ArrowLeft, CheckCircle, AlertCircle } from 'lucide-react'

export default function AddGymPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', location: '', pricePerDay: '', description: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.location.trim() || !form.pricePerDay) {
      setError('Please fill in all required fields.')
      return
    }
    if (Number(form.pricePerDay) <= 0) {
      setError('Price must be greater than 0.')
      return
    }
    setLoading(true)
    try {
      const { error: err } = await supabase.from('gyms').insert({
        name: form.name.trim(),
        location: form.location.trim(),
        pricePerDay: Number(form.pricePerDay),
        description: form.description.trim(),
        ownerId: user.id,
        isApproved: false,
      })
      if (err) throw err
      setSuccess(true)
      setTimeout(() => navigate('/owner'), 2000)
    } catch (err) {
      setError(err.message || 'Failed to add gym. Please try again.')
    }
    setLoading(false)
  }

  if (success) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4">
        <div className="text-center animate-fade-up">
          <div className="w-20 h-20 bg-green-500/20 border border-green-500/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={36} className="text-green-500" />
          </div>
          <h2 className="font-display font-bold text-2xl text-white mb-2">Gym Submitted!</h2>
          <p className="text-gray-400 font-body mb-1">Your gym has been submitted for admin approval.</p>
          <p className="text-gray-500 font-body text-sm">Redirecting to dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="page-container max-w-2xl mx-auto">
      {/* Header */}
      <button onClick={() => navigate('/owner')}
        className="flex items-center gap-2 text-gray-400 hover:text-white text-sm font-display font-medium transition-colors mb-6">
        <ArrowLeft size={15} /> Back to Dashboard
      </button>

      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <Plus size={16} className="text-brand-500" />
          <span className="text-brand-500 text-sm font-display font-semibold uppercase tracking-widest">Owner</span>
        </div>
        <h1 className="section-title">Add New Gym</h1>
        <p className="text-gray-500 font-body mt-1">Fill in the details below. Your gym will be reviewed by our admin before going live.</p>
      </div>

      {/* Info Banner */}
      <div className="flex items-start gap-3 bg-brand-500/10 border border-brand-500/20 rounded-xl p-4 mb-6">
        <Dumbbell size={16} className="text-brand-500 mt-0.5 flex-shrink-0" />
        <div>
          <p className="text-brand-400 text-sm font-display font-semibold">Approval Required</p>
          <p className="text-gray-400 text-sm font-body mt-0.5">Your gym listing will be visible to users once approved by our admin team. This usually takes 24–48 hours.</p>
        </div>
      </div>

      {/* Form */}
      <div className="card border border-dark-500 p-6 md:p-8">
        {error && (
          <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl px-4 py-3 mb-5 text-sm font-body">
            <AlertCircle size={15} className="flex-shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="label">
              Gym Name <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Dumbbell size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                name="name"
                type="text"
                placeholder="e.g., Fitness First Rajkot"
                value={form.name}
                onChange={handleChange}
                className="input-field pl-10"
                required
                maxLength={100}
              />
            </div>
          </div>

          <div>
            <label className="label">
              Location <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <MapPin size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                name="location"
                type="text"
                placeholder="e.g., Kalawad Road, Rajkot, Gujarat"
                value={form.location}
                onChange={handleChange}
                className="input-field pl-10"
                required
                maxLength={200}
              />
            </div>
          </div>

          <div>
            <label className="label">
              Price Per Day (₹) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <IndianRupee size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                name="pricePerDay"
                type="number"
                placeholder="e.g., 299"
                value={form.pricePerDay}
                onChange={handleChange}
                className="input-field pl-10"
                required
                min="1"
                max="10000"
              />
            </div>
            <p className="text-gray-600 text-xs font-body mt-1">Set a competitive day-pass price in Indian Rupees</p>
          </div>

          <div>
            <label className="label">Description</label>
            <div className="relative">
              <FileText size={16} className="absolute left-3.5 top-4 text-gray-500" />
              <textarea
                name="description"
                placeholder="Describe your gym — equipment, facilities, specialties, timings..."
                value={form.description}
                onChange={handleChange}
                className="input-field pl-10 resize-none"
                rows={4}
                maxLength={500}
              />
            </div>
            <p className="text-gray-600 text-xs font-body mt-1">{form.description.length}/500 characters</p>
          </div>

          <div className="pt-2 flex gap-3">
            <button type="button" onClick={() => navigate('/owner')} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {loading ? (
                <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Submitting...</>
              ) : (
                <><Plus size={16} /> Submit Gym</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
