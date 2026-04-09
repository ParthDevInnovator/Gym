import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import GymCard from '../components/GymCard'
import LoadingSpinner from '../components/LoadingSpinner'
import { Dumbbell, Zap, Shield, Users, ChevronRight, Flame } from 'lucide-react'

export default function HomePage() {
  const [gyms, setGyms] = useState([])
  const [loading, setLoading] = useState(true)
  const { user, profile } = useAuth()

  useEffect(() => {
    fetchGyms()
  }, [])

  async function fetchGyms() {
    const { data } = await supabase
      .from('gyms')
      .select('*')
      .eq('isApproved', true)
      .order('created_at', { ascending: false })
    setGyms(data || [])
    setLoading(false)
  }

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-500/10 via-transparent to-dark-900" />
        <div className="absolute top-20 right-0 w-96 h-96 bg-brand-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-20 w-64 h-64 bg-brand-600/5 rounded-full blur-2xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 mb-6 animate-fade-up" style={{animationFillMode:'both'}}>
              <div className="flex items-center gap-1.5 bg-brand-500/15 border border-brand-500/25 text-brand-400 text-xs font-display font-semibold px-3 py-1.5 rounded-full">
                <Flame size={12} />
                India's Gym Discovery Platform
              </div>
            </div>

            <h1 className="font-display font-extrabold text-5xl md:text-6xl lg:text-7xl text-white leading-[1.05] mb-6 animate-fade-up animate-delay-100" style={{animationFillMode:'both', opacity:0}}>
              Find Your{' '}
              <span className="text-brand-500 relative">
                Perfect Gym
                <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gradient-to-r from-brand-500 to-brand-600/0 rounded" />
              </span>{' '}
              & Start Training
            </h1>

            <p className="text-gray-400 text-lg md:text-xl font-body leading-relaxed mb-8 max-w-xl animate-fade-up animate-delay-200" style={{animationFillMode:'both', opacity:0}}>
              Discover top-rated gyms in your city. Book a day pass instantly. No commitments, no memberships.
            </p>

            <div className="flex flex-wrap gap-3 animate-fade-up animate-delay-300" style={{animationFillMode:'both', opacity:0}}>
              <a href="#gyms" className="btn-primary flex items-center gap-2">
                Explore Gyms <ChevronRight size={16} />
              </a>
              {!user && (
                <Link to="/auth?tab=signup" className="btn-secondary flex items-center gap-2">
                  List Your Gym
                </Link>
              )}
              {user && profile?.role === 'owner' && (
                <Link to="/owner/add-gym" className="btn-secondary flex items-center gap-2">
                  Add Your Gym
                </Link>
              )}
            </div>

            {/* Stats */}
            <div className="flex flex-wrap gap-8 mt-12 animate-fade-up animate-delay-400" style={{animationFillMode:'both', opacity:0}}>
              <div>
                <p className="font-display font-bold text-2xl text-white">{gyms.length}+</p>
                <p className="text-gray-500 text-sm font-body">Gyms Listed</p>
              </div>
              <div className="w-px bg-dark-600" />
              <div>
                <p className="font-display font-bold text-2xl text-white">24/7</p>
                <p className="text-gray-500 text-sm font-body">Instant Booking</p>
              </div>
              <div className="w-px bg-dark-600" />
              <div>
                <p className="font-display font-bold text-2xl text-white">100%</p>
                <p className="text-gray-500 text-sm font-body">Verified Gyms</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 border-y border-dark-600 bg-dark-800/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Zap, title: 'Instant Booking', desc: 'Book any gym with one click. Get instant confirmation from owners.' },
              { icon: Shield, title: 'Verified Gyms', desc: 'Every gym is reviewed and approved by our admin team.' },
              { icon: Users, title: 'For Owners Too', desc: 'List your gym and manage all bookings from your dashboard.' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-4 p-5 rounded-2xl bg-dark-800/50 border border-dark-600">
                <div className="w-10 h-10 bg-brand-500/15 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Icon size={18} className="text-brand-500" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-white mb-1">{title}</h3>
                  <p className="text-gray-500 text-sm font-body leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gym Listing */}
      <section id="gyms" className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Dumbbell size={16} className="text-brand-500" />
                <span className="text-brand-500 text-sm font-display font-semibold uppercase tracking-widest">Explore</span>
              </div>
              <h2 className="section-title">Available Gyms</h2>
            </div>
            {gyms.length > 0 && (
              <p className="text-gray-500 text-sm font-body hidden sm:block">
                {gyms.length} gym{gyms.length !== 1 ? 's' : ''} found
              </p>
            )}
          </div>

          {loading ? (
            <LoadingSpinner fullScreen={false} />
          ) : gyms.length === 0 ? (
            <div className="text-center py-24">
              <div className="w-20 h-20 bg-dark-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Dumbbell size={32} className="text-gray-600" />
              </div>
              <h3 className="font-display font-bold text-xl text-white mb-2">No Gyms Yet</h3>
              <p className="text-gray-500 font-body mb-6">Be the first to list a gym on GymPass!</p>
              {user && profile?.role === 'owner' && (
                <Link to="/owner/add-gym" className="btn-primary">Add Your Gym</Link>
              )}
              {!user && (
                <Link to="/auth?tab=signup" className="btn-primary">Get Started as Owner</Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {gyms.map((gym, i) => (
                <GymCard key={gym.id} gym={gym} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
