import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import LoadingSpinner from '../components/LoadingSpinner'
import {
  Shield, Dumbbell, CheckCircle, XCircle, MapPin,
  IndianRupee, Users, BookOpen, TrendingUp, AlertCircle, Clock, Eye
} from 'lucide-react'
import { Link } from 'react-router-dom'

export default function AdminPage() {
  const [gyms, setGyms] = useState([])
  const [users, setUsers] = useState([])
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState(null)
  const [activeTab, setActiveTab] = useState('gyms')

  useEffect(() => {
    fetchAll()
  }, [])

  async function fetchAll() {
    const [{ data: gymData }, { data: userData }, { data: bookingData }] = await Promise.all([
      supabase.from('gyms').select('*, users(name, email)').order('created_at', { ascending: false }),
      supabase.from('users').select('*').order('created_at', { ascending: false }),
      supabase.from('bookings').select('*, users(name, email), gyms(name)').order('created_at', { ascending: false }),
    ])
    setGyms(gymData || [])
    setUsers(userData || [])
    setBookings(bookingData || [])
    setLoading(false)
  }

  function showToast(msg, type = 'success') {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  async function toggleApproval(gymId, current) {
    const { error } = await supabase.from('gyms').update({ isApproved: !current }).eq('id', gymId)
    if (error) { showToast('Update failed', 'error'); return }
    setGyms(prev => prev.map(g => g.id === gymId ? { ...g, isApproved: !current } : g))
    showToast(!current ? 'Gym approved and live!' : 'Gym approval revoked.')
  }

  const stats = {
    totalGyms: gyms.length,
    approvedGyms: gyms.filter(g => g.isApproved).length,
    pendingGyms: gyms.filter(g => !g.isApproved).length,
    totalUsers: users.length,
    owners: users.filter(u => u.role === 'owner').length,
    totalBookings: bookings.length,
  }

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
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <Shield size={16} className="text-purple-500" />
          <span className="text-purple-500 text-sm font-display font-semibold uppercase tracking-widest">Admin Panel</span>
        </div>
        <h1 className="section-title">Admin Dashboard</h1>
        <p className="text-gray-500 font-body mt-1">Manage gyms, users, and bookings across the platform</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {[
          { icon: Dumbbell, label: 'Total Gyms', value: stats.totalGyms, color: 'blue' },
          { icon: CheckCircle, label: 'Approved', value: stats.approvedGyms, color: 'green' },
          { icon: Clock, label: 'Pending Review', value: stats.pendingGyms, color: 'yellow' },
          { icon: Users, label: 'Total Users', value: stats.totalUsers, color: 'purple' },
          { icon: TrendingUp, label: 'Gym Owners', value: stats.owners, color: 'brand' },
          { icon: BookOpen, label: 'All Bookings', value: stats.totalBookings, color: 'brand' },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="card border border-dark-500 p-4">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3
              ${color === 'brand' ? 'bg-brand-500/15' : color === 'green' ? 'bg-green-500/15' : color === 'yellow' ? 'bg-yellow-500/15' : color === 'purple' ? 'bg-purple-500/15' : 'bg-blue-500/15'}`}>
              <Icon size={16} className={
                color === 'brand' ? 'text-brand-500' : color === 'green' ? 'text-green-500' : color === 'yellow' ? 'text-yellow-500' : color === 'purple' ? 'text-purple-500' : 'text-blue-500'
              } />
            </div>
            <p className="font-display font-extrabold text-2xl text-white">{value}</p>
            <p className="text-gray-500 text-sm font-body">{label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-dark-600">
        {[
          { id: 'gyms', label: 'Gyms', icon: Dumbbell, badge: stats.pendingGyms },
          { id: 'users', label: 'Users', icon: Users },
          { id: 'bookings', label: 'Bookings', icon: BookOpen },
        ].map(({ id, label, icon: Icon, badge }) => (
          <button key={id} onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-display font-semibold border-b-2 transition-all -mb-px
              ${activeTab === id ? 'border-purple-500 text-purple-400' : 'border-transparent text-gray-500 hover:text-white'}`}>
            <Icon size={15} />
            {label}
            {badge > 0 && (
              <span className="bg-yellow-500 text-dark-900 text-xs font-bold px-1.5 py-0.5 rounded-full">{badge}</span>
            )}
          </button>
        ))}
      </div>

      {/* Gyms Tab */}
      {activeTab === 'gyms' && (
        <div className="space-y-4">
          {gyms.length === 0 ? (
            <div className="text-center py-16 text-gray-500 font-body">No gyms found.</div>
          ) : (
            gyms.map((gym, i) => (
              <div key={gym.id} className="card border border-dark-500 p-5 animate-fade-up"
                style={{ animationDelay: `${i * 50}ms`, animationFillMode: 'both', opacity: 0 }}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${gym.isApproved ? 'bg-green-500/15' : 'bg-yellow-500/15'}`}>
                      <Dumbbell size={18} className={gym.isApproved ? 'text-green-500' : 'text-yellow-500'} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="font-display font-bold text-white">{gym.name}</h3>
                        {gym.isApproved ? (
                          <span className="badge badge-confirmed"><CheckCircle size={10} /> Approved</span>
                        ) : (
                          <span className="badge badge-pending"><Clock size={10} /> Pending</span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-3 text-xs text-gray-500 font-body">
                        <span className="flex items-center gap-1"><MapPin size={11} className="text-brand-500" />{gym.location}</span>
                        <span className="flex items-center gap-1"><IndianRupee size={11} className="text-brand-500" />₹{gym.pricePerDay}/day</span>
                        <span className="flex items-center gap-1"><Users size={11} className="text-purple-500" />Owner: {gym.users?.name || 'Unknown'}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Link to={`/gym/${gym.id}`}
                      className="flex items-center gap-1.5 bg-dark-600 hover:bg-dark-500 border border-dark-400 text-gray-300 px-3 py-2 rounded-xl text-sm font-display font-medium transition-all">
                      <Eye size={13} /> View
                    </Link>
                    <button onClick={() => toggleApproval(gym.id, gym.isApproved)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-display font-semibold transition-all
                        ${gym.isApproved
                          ? 'bg-red-500/15 hover:bg-red-500/25 border border-red-500/25 text-red-400'
                          : 'bg-green-500/15 hover:bg-green-500/25 border border-green-500/25 text-green-400'
                        }`}>
                      {gym.isApproved ? <><XCircle size={13} /> Revoke</> : <><CheckCircle size={13} /> Approve</>}
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="space-y-3">
          {users.map((u, i) => (
            <div key={u.id} className="card border border-dark-500 p-4 flex items-center justify-between gap-4 animate-fade-up"
              style={{ animationDelay: `${i * 40}ms`, animationFillMode: 'both', opacity: 0 }}>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-dark-600 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Users size={15} className="text-gray-400" />
                </div>
                <div>
                  <p className="font-display font-semibold text-white text-sm">{u.name}</p>
                  <p className="text-gray-500 text-xs font-body">{u.email}</p>
                </div>
              </div>
              <span className={`badge text-xs font-display font-semibold capitalize px-2.5 py-1 rounded-full
                ${u.role === 'owner' ? 'bg-blue-500/15 text-blue-400 border border-blue-500/20' :
                  u.role === 'admin' ? 'bg-purple-500/15 text-purple-400 border border-purple-500/20' :
                  'bg-green-500/15 text-green-400 border border-green-500/20'}`}>
                {u.role}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Bookings Tab */}
      {activeTab === 'bookings' && (
        <div className="space-y-3">
          {bookings.map((b, i) => (
            <div key={b.id} className="card border border-dark-500 p-4 animate-fade-up"
              style={{ animationDelay: `${i * 40}ms`, animationFillMode: 'both', opacity: 0 }}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-display font-semibold text-white text-sm">{b.users?.name}</span>
                    <span className="text-gray-600 text-xs">→</span>
                    <span className="text-brand-400 text-sm font-display font-medium">{b.gyms?.name}</span>
                    <span className={`badge text-xs
                      ${b.status === 'confirmed' ? 'badge-confirmed' : b.status === 'rejected' ? 'badge-rejected' : 'badge-pending'}`}>
                      {b.status}
                    </span>
                  </div>
                  <div className="flex gap-3 text-xs text-gray-500 font-body">
                    <span>{b.users?.email}</span>
                    <span>• {new Date(b.date).toLocaleDateString('en-IN')}</span>
                  </div>
                </div>
                <span className="text-gray-600 text-xs font-body">
                  {new Date(b.created_at).toLocaleDateString('en-IN')}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
