import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Dumbbell, Menu, X, ChevronDown, LogOut, User, LayoutDashboard, BookOpen, Shield } from 'lucide-react'

export default function Navbar() {
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
    setDropdownOpen(false)
    setMobileOpen(false)
  }

  const isActive = (path) => location.pathname === path

  return (
    <nav className="sticky top-0 z-50 bg-dark-900/80 backdrop-blur-xl border-b border-dark-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center group-hover:bg-brand-600 transition-colors">
              <Dumbbell size={18} className="text-white" />
            </div>
            <span className="font-display font-bold text-xl text-white">
              Gym<span className="text-brand-500">Pass</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            <Link to="/" className={`nav-link px-3 py-2 rounded-lg ${isActive('/') ? 'text-white bg-dark-600' : ''}`}>
              Gyms
            </Link>
            {user && profile?.role === 'user' && (
              <Link to="/my-bookings" className={`nav-link px-3 py-2 rounded-lg ${isActive('/my-bookings') ? 'text-white bg-dark-600' : ''}`}>
                My Bookings
              </Link>
            )}
            {user && profile?.role === 'owner' && (
              <Link to="/owner" className={`nav-link px-3 py-2 rounded-lg ${isActive('/owner') ? 'text-white bg-dark-600' : ''}`}>
                Dashboard
              </Link>
            )}
            {user && profile?.role === 'admin' && (
              <Link to="/admin" className={`nav-link px-3 py-2 rounded-lg ${isActive('/admin') ? 'text-white bg-dark-600' : ''}`}>
                Admin
              </Link>
            )}
          </div>

          {/* Desktop Auth */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 bg-dark-700 hover:bg-dark-600 border border-dark-500 rounded-xl px-3 py-2 transition-all"
                >
                  <div className="w-7 h-7 bg-brand-500/20 rounded-lg flex items-center justify-center">
                    <User size={14} className="text-brand-400" />
                  </div>
                  <span className="text-sm font-display font-medium text-white max-w-[120px] truncate">
                    {profile?.name || 'User'}
                  </span>
                  <ChevronDown size={14} className={`text-gray-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 card border border-dark-500 shadow-2xl py-1 animate-fade-in">
                    <div className="px-4 py-2 border-b border-dark-600">
                      <p className="text-xs text-gray-500 font-display">Signed in as</p>
                      <p className="text-sm text-white font-display font-medium truncate">{profile?.email}</p>
                      <span className={`text-xs font-display font-semibold capitalize px-2 py-0.5 rounded-full mt-1 inline-block
                        ${profile?.role === 'owner' ? 'bg-blue-500/20 text-blue-400' : 
                          profile?.role === 'admin' ? 'bg-purple-500/20 text-purple-400' : 
                          'bg-green-500/20 text-green-400'}`}>
                        {profile?.role}
                      </span>
                    </div>
                    {profile?.role === 'owner' && (
                      <Link to="/owner/add-gym" onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-dark-600 transition-colors font-display">
                        <LayoutDashboard size={14} />
                        Add Gym
                      </Link>
                    )}
                    <button onClick={handleSignOut}
                      className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-dark-600 transition-colors font-display">
                      <LogOut size={14} />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/auth" className="btn-ghost text-sm py-2">Sign In</Link>
                <Link to="/auth?tab=signup" className="btn-primary text-sm py-2 px-4">Get Started</Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 rounded-lg hover:bg-dark-600 transition-colors">
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-dark-600 bg-dark-800 animate-fade-in">
          <div className="px-4 py-3 space-y-1">
            <Link to="/" onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-gray-300 hover:text-white hover:bg-dark-600 font-display font-medium transition-colors">
              <Dumbbell size={16} /> All Gyms
            </Link>
            {user && profile?.role === 'user' && (
              <Link to="/my-bookings" onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-gray-300 hover:text-white hover:bg-dark-600 font-display font-medium transition-colors">
                <BookOpen size={16} /> My Bookings
              </Link>
            )}
            {user && profile?.role === 'owner' && (
              <>
                <Link to="/owner" onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-gray-300 hover:text-white hover:bg-dark-600 font-display font-medium transition-colors">
                  <LayoutDashboard size={16} /> Dashboard
                </Link>
                <Link to="/owner/add-gym" onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-gray-300 hover:text-white hover:bg-dark-600 font-display font-medium transition-colors">
                  <LayoutDashboard size={16} /> Add Gym
                </Link>
              </>
            )}
            {user && profile?.role === 'admin' && (
              <Link to="/admin" onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-gray-300 hover:text-white hover:bg-dark-600 font-display font-medium transition-colors">
                <Shield size={16} /> Admin Panel
              </Link>
            )}
            <div className="pt-2 border-t border-dark-600">
              {user ? (
                <div>
                  <div className="px-3 py-2 text-sm text-gray-400 font-display">{profile?.name}</div>
                  <button onClick={handleSignOut}
                    className="flex items-center gap-2 w-full px-3 py-2.5 rounded-lg text-red-400 hover:bg-dark-600 font-display font-medium transition-colors">
                    <LogOut size={16} /> Sign Out
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <Link to="/auth" onClick={() => setMobileOpen(false)} className="block btn-secondary text-center text-sm py-2.5">Sign In</Link>
                  <Link to="/auth?tab=signup" onClick={() => setMobileOpen(false)} className="block btn-primary text-center text-sm py-2.5">Get Started</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}
