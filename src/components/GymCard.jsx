import { Link } from 'react-router-dom'
import { MapPin, IndianRupee, ArrowRight, Dumbbell } from 'lucide-react'

const GYM_IMAGES = [
  'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600&q=80',
  'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=600&q=80',
  'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600&q=80',
  'https://images.unsplash.com/photo-1593079831268-3381b0db4a77?w=600&q=80',
  'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=600&q=80',
  'https://images.unsplash.com/photo-1548690312-e3b507d8c110?w=600&q=80',
]

function getImageForGym(gymId) {
  const index = gymId ? gymId.charCodeAt(0) % GYM_IMAGES.length : 0
  return GYM_IMAGES[index]
}

export default function GymCard({ gym, index = 0 }) {
  const imageUrl = getImageForGym(gym.id)

  return (
    <Link
      to={`/gym/${gym.id}`}
      className="card card-hover group block animate-fade-up"
      style={{ animationDelay: `${index * 80}ms`, animationFillMode: 'both', opacity: 0 }}
    >
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={imageUrl}
          alt={gym.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => { e.target.style.display = 'none' }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-900/80 via-transparent to-transparent" />
        <div className="absolute top-3 right-3">
          <div className="flex items-center gap-1 bg-brand-500 text-white text-xs font-display font-bold px-2.5 py-1 rounded-lg">
            <IndianRupee size={11} />
            {gym.pricePerDay}/day
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-display font-bold text-lg text-white group-hover:text-brand-400 transition-colors leading-tight">
            {gym.name}
          </h3>
          <ArrowRight size={16} className="text-gray-600 group-hover:text-brand-500 group-hover:translate-x-1 transition-all mt-1 flex-shrink-0" />
        </div>

        <div className="flex items-center gap-1.5 text-gray-400 mb-3">
          <MapPin size={13} className="text-brand-500 flex-shrink-0" />
          <span className="text-sm font-body truncate">{gym.location}</span>
        </div>

        {gym.description && (
          <p className="text-gray-500 text-sm font-body line-clamp-2 leading-relaxed">
            {gym.description}
          </p>
        )}

        <div className="flex items-center justify-between mt-4 pt-4 border-t border-dark-600">
          <div className="flex items-center gap-1.5 text-gray-500 text-xs font-display">
            <Dumbbell size={12} />
            <span>Available Now</span>
          </div>
          <span className="text-brand-500 text-xs font-display font-semibold group-hover:text-brand-400 transition-colors">
            View Details →
          </span>
        </div>
      </div>
    </Link>
  )
}
