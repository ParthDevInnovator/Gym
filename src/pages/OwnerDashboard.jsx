import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'
import {
  LayoutDashboard, Plus, Dumbbell, Users, BookOpen,
  CheckCircle, XCircle, Clock, MapPin, Calendar,
  IndianRupee, Eye, TrendingUp, AlertCircle
} from 'lucide-react'

function StatusBadge({ status }) {
  const map = {
    pending: { cls: 'badge-pending', icon: Clock, label: 'Pending' },
    confirmed: { cls: 'badge-confirmed', icon: CheckCircle, label: 'Confirmed' },
    rejected: { cls: 'badge-rejected', icon: XCircle, label: 'Rejected' },
  }
  const { cls, icon: Icon, label } = map[status] || map.pending
  return <span className={cls}><Icon size={11} />{label}</span>
}

export default function OwnerDashboard() {
  const { user, profile } = useAuth()
  const [gyms, setGyms] = useState([])
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')
  const [toast, setToast] = useState(null)

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    const { data: gymData } = await supabase
      .from('gyms').select('*').eq('ownerId', user.id).order('created_at', { ascending: false })
    setGyms(gymData || [])

    if (gymData?.length) {
      const gymIds = gymData.map(g => g.id)
      const { data: bookingData } = await supabase
        .from('bookings')
        .select('*, users(*), gyms(*)')
        .in('gymId', gymIds)
        .order('created_at', { ascending: false })
      setBookings(bookingData || [])
    }
    setLoading(false)
  }

  function showToast(msg, type = 'success') {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  async function updateBooking(bookingId, status) {
    const { error } = await supabase.from('bookings').update({ status }).eq('id', bookingId)
    if (error) { showToast('Update failed', 'error'); return }
    setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status } : b))
    showToast(`Booking ${status} successfully!`)
  }

  const stats = {
    totalGyms: gyms.length,
    approvedGyms: gyms.filter(g => g.isApproved).length,
    pendingBookings: bookings.filter(b => b.status === 'pending').length,
    confirmedBookings: bookings.filter(b => b.status === 'confirmed').length,
  }

  const pendingBookings = bookings.filter(b => b.status === 'pending')

  if (loading) return <LoadingSpinner />

  return (
    <div className="page-container">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border shadow-xl animate-slide-in font-body text-sm max-w-xs
          ${toast.type === 'error' ? 'bg-red-500/15 border-red-500/25 text-red-300' : 'bg-green-500/15 border-green-500/25 text-green-300'}`}>
          {toast.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle size={16} />}
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <LayoutDashboard size={16} className="text-brand-500" />
            <span className="text-brand-500 text-sm font-display font-semibold uppercase tracking-widest">Owner</span>
          </div>
          <h1 className="section-title">Dashboard</h1>
          <p className="text-gray-500 font-body mt-1">Welcome back, {profile?.name}</p>
        </div>
        <Link to="/owner/add-gym" className="btn-primary flex items-center gap-2 self-start sm:self-auto">
          <Plus size={18} /> Add New Gym
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { icon: Dumbbell, label: 'Total Gyms', value: stats.totalGyms, color: 'blue' },
          { icon: CheckCircle, label: 'Approved', value: stats.approvedGyms, color: 'green' },
          { icon: Clock, label: 'Pending Bookings', value: stats.pendingBookings, color: 'yellow' },
          { icon: TrendingUp, label: 'Confirmed', value: stats.confirmedBookings, color: 'brand' },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="card border border-dark-500 p-5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3
              ${color === 'brand' ? 'bg-brand-500/15' : color === 'green' ? 'bg-green-500/15' : color === 'yellow' ? 'bg-yellow-500/15' : 'bg-blue-500/15'}`}>
              <Icon size={18} className={
                color === 'brand' ? 'text-brand-500' : color === 'green' ? 'text-green-500' : color === 'yellow' ? 'text-yellow-500' : 'text-blue-500'
              } />
            </div>
            <p className="font-display font-extrabold text-3xl text-white">{value}</p>
            <p className="text-gray-500 text-sm font-body mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-dark-600 pb-0">
        {[
          { id: 'overview', label: 'My Gyms', icon: Dumbbell },
          { id: 'bookings', label: `Bookings${stats.pendingBookings > 0 ? ` (${stats.pendingBookings})` : ''}`, icon: BookOpen },
        ].map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-display font-semibold border-b-2 transition-all -mb-px
              ${activeTab === id ? 'border-brand-500 text-brand-500' : 'border-transparent text-gray-500 hover:text-white'}`}>
            <Icon size={15} />{label}
          </button>
        ))}
      </div>

      {/* Gyms Tab */}
      {activeTab === 'overview' && (
        <div>
          {gyms.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-20 h-20 bg-dark-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Dumbbell size={32} className="text-gray-600" />
              </div>
              <h3 className="font-display font-bold text-xl text-white mb-2">No Gyms Listed Yet</h3>
              <p className="text-gray-500 font-body mb-6">Add your first gym to start receiving bookings.</p>
              <Link to="/owner/add-gym" className="btn-primary">Add Your First Gym</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {gyms.map((gym, i) => (
                <div key={gym.id} className="card border border-dark-500 p-5 animate-fade-up"
                  style={{ animationDelay: `${i * 80}ms`, animationFillMode: 'both', opacity: 0 }}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 bg-brand-500/15 rounded-xl flex items-center justify-center">
                      <Dumbbell size={18} className="text-brand-500" />
                    </div>
                    <div className="flex gap-2">
                      {gym.isApproved ? (
                        <span className="badge badge-confirmed">
                          <CheckCircle size={10} /> Approved
                        </span>
                      ) : (
                        <span className="badge badge-pending">
                          <Clock size={10} /> Pending Approval
                        </span>
                      )}
                    </div>
                  </div>
                  <h3 className="font-display font-bold text-lg text-white mb-1">{gym.name}</h3>
                  <div className="flex items-center gap-1.5 text-gray-500 text-sm font-body mb-1">
                    <MapPin size={12} className="text-brand-500" />
                    {gym.location}
                  </div>
                  <div className="flex items-center gap-1 text-brand-400 font-display font-semibold text-sm mb-3">
                    <IndianRupee size={13} /> ₹{gym.pricePerDay}/day
                  </div>
                  {gym.description && (
                    <p className="text-gray-600 text-xs font-body line-clamp-2 mb-3">{gym.description}</p>
                  )}
                  <div className="pt-3 border-t border-dark-600 flex items-center justify-between">
                    <span className="text-gray-600 text-xs font-body">
                      {bookings.filter(b => b.gymId === gym.id).length} bookings
                    </span>
                    <Link to={`/gym/${gym.id}`}
                      className="flex items-center gap-1.5 text-brand-500 hover:text-brand-400 text-xs font-display font-semibold transition-colors">
                      <Eye size={12} /> View Page
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Bookings Tab */}
      {activeTab === 'bookings' && (
        <div className="space-y-4">
          {bookings.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-20 h-20 bg-dark-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <BookOpen size={32} className="text-gray-600" />
              </div>
              <h3 className="font-display font-bold text-xl text-white mb-2">No Bookings Yet</h3>
              <p className="text-gray-500 font-body">Bookings from users will appear here.</p>
            </div>
          ) : (
            bookings.map((booking, i) => (
              <div key={booking.id}
                className="card border border-dark-500 p-5 animate-fade-up"
                style={{ animationDelay: `${i * 60}ms`, animationFillMode: 'both', opacity: 0 }}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-dark-600 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Users size={16} className="text-gray-400" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="font-display font-semibold text-white">
                          {booking.users?.name || 'Unknown User'}
                        </span>
                        <StatusBadge status={booking.status} />
                      </div>
                      <p className="text-gray-500 text-xs font-body mb-1">{booking.users?.email}</p>
                      <div className="flex flex-wrap gap-3 text-xs text-gray-500 font-body">
                        <span className="flex items-center gap-1">
                          <Dumbbell size={11} className="text-brand-500" />
                          {booking.gyms?.name}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar size={11} className="text-brand-500" />
                          {new Date(booking.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </span>
                      </div>
                    </div>
                  </div>

                  {booking.status === 'pending' && (
                    <div className="flex gap-2 flex-shrink-0">
                      <button onClick={() => updateBooking(booking.id, 'confirmed')}
                        className="flex items-center gap-1.5 bg-green-500/15 hover:bg-green-500/25 border border-green-500/25 text-green-400 px-3 py-2 rounded-xl text-sm font-display font-semibold transition-all">
                        <CheckCircle size={14} /> Accept
                      </button>
                      <button onClick={() => updateBooking(booking.id, 'rejected')}
                        className="flex items-center gap-1.5 bg-red-500/15 hover:bg-red-500/25 border border-red-500/25 text-red-400 px-3 py-2 rounded-xl text-sm font-display font-semibold transition-all">
                        <XCircle size={14} /> Reject
                      </button>
                    </div>
                  )}
                  {booking.status !== 'pending' && (
                    <span className="text-gray-600 text-xs font-body flex-shrink-0">
                      {new Date(booking.created_at).toLocaleDateString('en-IN')}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
