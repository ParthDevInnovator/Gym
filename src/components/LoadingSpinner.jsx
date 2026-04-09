import { Dumbbell } from 'lucide-react'

export default function LoadingSpinner({ fullScreen = true, size = 'md' }) {
  if (fullScreen) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-900">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-16 h-16 rounded-2xl bg-brand-500/20 flex items-center justify-center animate-pulse-slow">
              <Dumbbell size={28} className="text-brand-500" />
            </div>
            <div className="absolute inset-0 rounded-2xl border-2 border-brand-500/30 animate-ping" />
          </div>
          <p className="text-gray-400 font-display font-medium text-sm">Loading GymPass...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-center justify-center py-12">
      <div className="w-8 h-8 border-2 border-brand-500/30 border-t-brand-500 rounded-full animate-spin" />
    </div>
  )
}
