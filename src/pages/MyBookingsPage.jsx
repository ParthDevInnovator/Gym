import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'
import { BookOpen, MapPin, Calendar, IndianRupee, Clock, CheckCircle, XCircle, Dumbbell } from 'lucide-react'

function StatusBadge({ status }) {
  const map = {
    pending: { cls: 'badge-pending', icon: Clock, label: 'Pending' },
    confirmed: { cls: 'badge-confirmed', icon: CheckCircle, label: 'Confirmed' },
    rejected: { cls: 'badge-rejected', icon: XCircle, label: 'Rejected' },
  }
  const { cls, icon: Icon, label } = map[status] || map.pending
  return (
    <span className={cls}>
      <Icon size={11} />
      {label}
    </span>
  )
}

export default function MyBookingsPage() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    fetchBookings()
  }, [])

  async function fetchBookings() {
    const { data } = await supabase
      .from('bookings')
      .select('*, gyms(*)')
      .eq('userId', user.id)
      .order('created_at', { ascending: false })
    setBookings(data || [])
    setLoading(false)
  }

  const filtered = filter === 'all' ? bookings : bookings.filter(b => b.status === filter)
  const counts = {
    all: bookings.length,
    pending: bookings.filter(b => b.status === 'pending').length,
    confirmed: bookings.filter(b => b.status === 'confirmed').length,
    rejected: bookings.filter(b => b.status === 'rejected').length,
  }

  return (
    <div className="page-container">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <BookOpen size={16} className="text-brand-500" />
          <span className="text-brand-500 text-sm font-display font-semibold uppercase tracking-widest">My Account</span>
        </div>
        <h1 className="section-title">My Bookings</h1>
        <p className="text-gray-500 font-body mt-1">Track all your gym booking requests</p>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {['all', 'pending', 'confirmed', 'rejected'].map(tab => (
          <button key={tab} onClick={() => setFilter(tab)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-display font-semibold whitespace-nowrap transition-all
              ${filter === tab ? 'bg-brand-500 text-white' : 'bg-dark-700 text-gray-400 hover:text-white border border-dark-500'}`}>
            <span className="capitalize">{tab}</span>
            <span className={`text-xs px-1.5 py-0.5 rounded-full ${filter === tab ? 'bg-white/20' : 'bg-dark-600'}`}>
              {counts[tab]}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner fullScreen={false} />
      ) : filtered.length === 0 ? (
        <div className="text-center py-24">
          <div className="w-20 h-20 bg-dark-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Dumbbell size={32} className="text-gray-600" />
          </div>
          <h3 className="font-display font-bold text-xl text-white mb-2">
            {filter === 'all' ? 'No Bookings Yet' : `No ${filter} bookings`}
          </h3>
          <p className="text-gray-500 font-body mb-6">
            {filter === 'all' ? 'Start by exploring gyms and making a booking.' : `You have no ${filter} bookings.`}
          </p>
          <Link to="/" className="btn-primary">Explore Gyms</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((booking, i) => (
            <div key={booking.id}
              className="card border border-dark-500 p-5 animate-fade-up hover:border-dark-400 transition-all"
              style={{ animationDelay: `${i * 60}ms`, animationFillMode: 'both', opacity: 0 }}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-brand-500/15 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Dumbbell size={20} className="text-brand-500" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="font-display font-bold text-white text-lg leading-tight">
                        {booking.gyms?.name || 'Unknown Gym'}
                      </h3>
                      <StatusBadge status={booking.status} />
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm text-gray-500 font-body">
                      <span className="flex items-center gap-1.5">
                        <MapPin size={13} className="text-brand-500" />
                        {booking.gyms?.location}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Calendar size={13} className="text-brand-500" />
                        {new Date(booking.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <IndianRupee size={13} className="text-brand-500" />
                        ₹{booking.gyms?.pricePerDay}/day
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:flex-col sm:items-end">
                  <Link to={`/gym/${booking.gymId}`}
                    className="text-brand-500 hover:text-brand-400 text-sm font-display font-semibold transition-colors whitespace-nowrap">
                    View Gym →
                  </Link>
                  <span className="text-gray-600 text-xs font-body">
                    {new Date(booking.created_at).toLocaleDateString('en-IN')}
                  </span>
                </div>
              </div>

              {booking.status === 'pending' && (
                <div className="mt-3 pt-3 border-t border-dark-600 flex items-center gap-2 text-yellow-500/80 text-xs font-body">
                  <Clock size={12} />
                  Waiting for gym owner to review your booking request
                </div>
              )}
              {booking.status === 'confirmed' && (
                <div className="mt-3 pt-3 border-t border-dark-600 flex items-center gap-2 text-green-500/80 text-xs font-body">
                  <CheckCircle size={12} />
                  Your booking is confirmed! Visit the gym on your booked date.
                </div>
              )}
              {booking.status === 'rejected' && (
                <div className="mt-3 pt-3 border-t border-dark-600 flex items-center gap-2 text-red-500/80 text-xs font-body">
                  <XCircle size={12} />
                  This booking was declined by the owner. Try a different date or gym.
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
