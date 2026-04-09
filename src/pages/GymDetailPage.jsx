import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'
import { MapPin, IndianRupee, Calendar, ArrowLeft, Dumbbell, CheckCircle, AlertCircle, Clock, X } from 'lucide-react'

const GYM_IMAGES = [
  'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&q=80',
  'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=1200&q=80',
  'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=1200&q=80',
  'https://images.unsplash.com/photo-1593079831268-3381b0db4a77?w=1200&q=80',
  'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=1200&q=80',
  'https://images.unsplash.com/photo-1548690312-e3b507d8c110?w=1200&q=80',
]

export default function GymDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, profile } = useAuth()
  const [gym, setGym] = useState(null)
  const [loading, setLoading] = useState(true)
  const [bookingDate, setBookingDate] = useState('')
  const [booking, setBooking] = useState(false)
  const [bookingStatus, setBookingStatus] = useState(null)
  const [toast, setToast] = useState(null)

  const imageUrl = gym ? GYM_IMAGES[gym.id?.charCodeAt(0) % GYM_IMAGES.length] : GYM_IMAGES[0]
  const today = new Date().toISOString().split('T')[0]

  useEffect(() => {
    fetchGym()
  }, [id])

  async function fetchGym() {
    const { data } = await supabase.from('gyms').select('*').eq('id', id).single()
    setGym(data)
    setLoading(false)
    if (data && user) checkExistingBooking(data.id)
  }

  async function checkExistingBooking(gymId) {
    const { data } = await supabase.from('bookings')
      .select('*')
      .eq('gymId', gymId)
      .eq('userId', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
    if (data?.length) setBookingStatus(data[0])
  }

  function showToast(msg, type = 'success') {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3500)
  }

  async function handleBook() {
    if (!user) { navigate('/auth'); return }
    if (!bookingDate) { showToast('Please select a date', 'error'); return }
    setBooking(true)
    try {
      const { error } = await supabase.from('bookings').insert({
        userId: user.id,
        gymId: gym.id,
        date: bookingDate,
        status: 'pending',
      })
      if (error) throw error
      showToast('Booking request sent! Awaiting owner confirmation.')
      checkExistingBooking(gym.id)
    } catch (err) {
      showToast(err.message || 'Booking failed', 'error')
    }
    setBooking(false)
  }

  if (loading) return <LoadingSpinner />
  if (!gym) return (
    <div className="page-container text-center py-24">
      <h2 className="font-display font-bold text-2xl text-white mb-4">Gym Not Found</h2>
      <Link to="/" className="btn-primary">Back to Home</Link>
    </div>
  )

  return (
    <div className="min-h-screen">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border shadow-xl animate-slide-in font-body text-sm max-w-xs
          ${toast.type === 'error' ? 'bg-red-500/15 border-red-500/25 text-red-300' : 'bg-green-500/15 border-green-500/25 text-green-300'}`}>
          {toast.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle size={16} />}
          {toast.msg}
          <button onClick={() => setToast(null)} className="ml-2 text-gray-400 hover:text-white"><X size={14} /></button>
        </div>
      )}

      {/* Hero Image */}
      <div className="relative h-64 md:h-80 lg:h-96 overflow-hidden">
        <img src={imageUrl} alt={gym.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-900 via-dark-900/40 to-transparent" />
        <button onClick={() => navigate(-1)}
          className="absolute top-4 left-4 flex items-center gap-2 bg-dark-900/70 backdrop-blur-sm hover:bg-dark-800 text-white px-3 py-2 rounded-xl border border-dark-500 transition-all text-sm font-display font-medium">
          <ArrowLeft size={15} /> Back
        </button>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-10 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Main Info */}
          <div className="lg:col-span-2">
            <div className="card p-6 md:p-8 mb-6">
              <div className="flex flex-wrap items-start gap-4 mb-6">
                <div className="flex-1 min-w-0">
                  <h1 className="font-display font-extrabold text-3xl md:text-4xl text-white mb-2 leading-tight">{gym.name}</h1>
                  <div className="flex items-center gap-1.5 text-gray-400">
                    <MapPin size={15} className="text-brand-500 flex-shrink-0" />
                    <span className="font-body">{gym.location}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 bg-brand-500/15 border border-brand-500/25 rounded-xl px-4 py-2">
                  <IndianRupee size={18} className="text-brand-500" />
                  <span className="font-display font-bold text-2xl text-brand-400">{gym.pricePerDay}</span>
                  <span className="text-gray-500 text-sm font-body">/day</span>
                </div>
              </div>

              {gym.description && (
                <div>
                  <h3 className="font-display font-semibold text-white mb-3 text-lg">About this Gym</h3>
                  <p className="text-gray-400 font-body leading-relaxed text-base">{gym.description}</p>
                </div>
              )}

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6 pt-6 border-t border-dark-600">
                {[
                  { icon: Dumbbell, label: 'Modern Equipment', sub: 'Well-maintained' },
                  { icon: Clock, label: 'Flexible Hours', sub: 'Book any day' },
                  { icon: CheckCircle, label: 'Verified Gym', sub: 'Admin approved' },
                ].map(({ icon: Icon, label, sub }) => (
                  <div key={label} className="flex items-center gap-3 p-3 bg-dark-700/50 rounded-xl">
                    <div className="w-8 h-8 bg-brand-500/15 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Icon size={15} className="text-brand-500" />
                    </div>
                    <div>
                      <p className="text-white text-xs font-display font-semibold">{label}</p>
                      <p className="text-gray-500 text-xs font-body">{sub}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Booking Card */}
          <div className="lg:col-span-1">
            <div className="card border-dark-500 p-6 sticky top-20">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-8 h-8 bg-brand-500/20 rounded-lg flex items-center justify-center">
                  <Calendar size={16} className="text-brand-500" />
                </div>
                <h3 className="font-display font-bold text-lg text-white">Book This Gym</h3>
              </div>

              {bookingStatus && (
                <div className={`flex items-center gap-2 p-3 rounded-xl mb-4 text-sm font-body
                  ${bookingStatus.status === 'confirmed' ? 'bg-green-500/10 border border-green-500/20 text-green-400' :
                    bookingStatus.status === 'rejected' ? 'bg-red-500/10 border border-red-500/20 text-red-400' :
                    'bg-yellow-500/10 border border-yellow-500/20 text-yellow-400'}`}>
                  {bookingStatus.status === 'confirmed' ? <CheckCircle size={14} /> :
                   bookingStatus.status === 'rejected' ? <AlertCircle size={14} /> :
                   <Clock size={14} />}
                  <span>
                    Last booking: <strong className="capitalize">{bookingStatus.status}</strong>{' '}
                    ({new Date(bookingStatus.date).toLocaleDateString('en-IN')})
                  </span>
                </div>
              )}

              {profile?.role === 'user' || !user ? (
                <div className="space-y-4">
                  <div>
                    <label className="label">Select Date</label>
                    <input
                      type="date"
                      min={today}
                      value={bookingDate}
                      onChange={e => setBookingDate(e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <div className="bg-dark-700/50 rounded-xl p-3">
                    <div className="flex justify-between items-center text-sm font-body">
                      <span className="text-gray-400">Price per day</span>
                      <span className="text-white font-display font-semibold">₹{gym.pricePerDay}</span>
                    </div>
                  </div>
                  {user ? (
                    <button onClick={handleBook} disabled={booking || !bookingDate} className="btn-primary w-full flex items-center justify-center gap-2">
                      {booking ? (
                        <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Booking...</>
                      ) : (
                        <><Calendar size={16} /> Book Now</>
                      )}
                    </button>
                  ) : (
                    <Link to="/auth" className="btn-primary w-full flex items-center justify-center gap-2">
                      Sign In to Book
                    </Link>
                  )}
                  <p className="text-gray-600 text-xs font-body text-center">
                    Booking request sent to owner for approval
                  </p>
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-gray-400 text-sm font-body">
                    {profile?.role === 'owner' ? 'Switch to a user account to book gyms.' : 'Admins cannot book gyms.'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
