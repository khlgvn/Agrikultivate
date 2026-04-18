import { X, Calendar, MapPin, Users, DollarSign, Clock } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface Event {
  id: number;
  name: string;
  date: string;
  location: string;
  image: string;
  sellers: number;
  description?: string;
  time?: string;
  fee?: number;
}

interface EventDetailsModalProps {
  event: Event;
  onClose: () => void;
  onJoinEvent: () => void;
}

export function EventDetailsModal({ event, onClose, onJoinEvent }: EventDetailsModalProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header Image */}
        <div className="relative h-64 bg-gradient-to-br from-[#F39C12] to-[#e67e22] overflow-hidden">
          <ImageWithFallback
            src={event.image}
            alt={event.name}
            className="w-full h-full object-cover"
          />
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-10 h-10 bg-white bg-opacity-90 hover:bg-opacity-100 rounded-full flex items-center justify-center transition-all shadow-lg"
          >
            <X size={20} className="text-[#000000]" />
          </button>
        </div>

        {/* Content */}
        <div className="p-8">
          <h2 className="text-[#000000] text-2xl mb-6">{event.name}</h2>

          {/* Event Details Grid */}
          <div className="grid grid-cols-2 gap-6 mb-6">
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-[#F39C12] bg-opacity-10 rounded-full flex items-center justify-center">
                  <Calendar size={20} className="text-[#F39C12]" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Date</p>
                  <p className="text-[#000000]">{event.date}</p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-[#F39C12] bg-opacity-10 rounded-full flex items-center justify-center">
                  <Clock size={20} className="text-[#F39C12]" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Time</p>
                  <p className="text-[#000000]">{event.time || '9:00 AM - 5:00 PM'}</p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-[#F39C12] bg-opacity-10 rounded-full flex items-center justify-center">
                  <MapPin size={20} className="text-[#F39C12]" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Location</p>
                  <p className="text-[#000000]">{event.location}</p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-[#F39C12] bg-opacity-10 rounded-full flex items-center justify-center">
                  <Users size={20} className="text-[#F39C12]" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Sellers</p>
                  <p className="text-[#000000]">{event.sellers} participating</p>
                </div>
              </div>
            </div>
          </div>

          {/* Registration Fee */}
          <div className="bg-gradient-to-r from-[#902020] to-[#902828] rounded-xl p-4 mb-6">
            <div className="flex items-center justify-between text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                  <DollarSign size={20} />
                </div>
                <div>
                  <p className="text-sm opacity-90">Registration Fee</p>
                  <p className="text-xl">₱{event.fee || 500}.00</p>
                </div>
              </div>
              <p className="text-sm opacity-75">per booth</p>
            </div>
          </div>

          {/* Description */}
          <div className="mb-6">
            <h3 className="text-[#000000] mb-3">About This Event</h3>
            <p className="text-gray-600 leading-relaxed">
              {event.description || `Join us for ${event.name}! This exciting campus event brings together local sellers, booth owners, and students to showcase and sell unique products. Whether you're selling handmade crafts, food items, or campus essentials, this is the perfect opportunity to connect with the university community.`}
            </p>
          </div>

          {/* Requirements */}
          <div className="bg-[#F0D858] bg-opacity-10 border border-[#F0D858] rounded-xl p-4 mb-8">
            <h3 className="text-[#000000] mb-2">Requirements to Join</h3>
            <ul className="text-gray-700 text-sm space-y-1 list-disc list-inside">
              <li>Valid university ID or business permit</li>
              <li>Complete business details and contact information</li>
              <li>Product/service description for booth setup</li>
              <li>Moderator approval required</li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button 
              onClick={onClose}
              className="flex-1 px-6 py-3 bg-gray-100 text-[#000000] rounded-xl hover:bg-gray-200 transition-colors"
            >
              Back
            </button>
            <button 
              onClick={onJoinEvent}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-[#902020] to-[#902828] text-white rounded-xl hover:shadow-lg transition-all"
            >
              Join Event
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}