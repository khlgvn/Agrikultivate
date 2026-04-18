import { ImageWithFallback } from './figma/ImageWithFallback';
import { Calendar, MapPin, Users } from 'lucide-react';
import { useState } from 'react';
import { EventDetailsModal } from './EventDetailsModal';
import { JoinEventFormModal, BusinessFormData } from './JoinEventFormModal';
import { toast } from 'sonner@2.0.3';

interface Event {
  id: number;
  name: string;
  date: string;
  location: string;
  image: string;
  sellers: number;
}

interface EventsViewProps {
  events: Event[];
  userType?: 'buyer' | 'seller' | 'guest';
}

export function EventsView({ events, userType = 'buyer' }: EventsViewProps) {
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [showJoinForm, setShowJoinForm] = useState(false);

  const handleJoinEvent = () => {
    if (userType === 'seller') {
      setShowJoinForm(true);
    } else {
      toast('Joining as a buyer is not yet supported.');
    }
  };

  const handleConfirmJoin = (formData: BusinessFormData) => {
    toast.success('Application Submitted!', {
      description: 'Your application has been submitted. Moderators will review your details and inform you soon.'
    });
    setShowJoinForm(false);
    setSelectedEvent(null);
  };

  const handleCloseJoinForm = () => {
    setShowJoinForm(false);
    // Return to events home (close all modals)
    setSelectedEvent(null);
  };

  const allEvents = [
    ...events,
    {
      id: 100,
      name: 'Tech Gadgets Expo',
      date: '28 August 2025',
      location: 'Engineering Building',
      image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
      sellers: 15
    },
    {
      id: 101,
      name: 'Artisan Crafts Fair',
      date: '05 September 2025',
      location: 'Arts Plaza',
      image: 'https://images.unsplash.com/photo-1533130061792-64b345e4a833?w=800',
      sellers: 20
    },
    {
      id: 102,
      name: 'Campus Book Sale',
      date: '12 September 2025',
      location: 'Library Grounds',
      image: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800',
      sellers: 10
    },
    {
      id: 103,
      name: 'Health & Wellness Fair',
      date: '19 September 2025',
      location: 'Student Center',
      image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800',
      sellers: 12
    }
  ];

  return (
    <>
      <div className="mb-6">
        <h2 className="text-gray-900 mb-2">Campus Events🎪</h2>
        <p className="text-gray-600">Join exciting campus events and discover local booth sellers</p>
      </div>

      {/* Calendar Navigation */}
      <div className="bg-white rounded-2xl p-6 mb-6">
        <h3 className="text-gray-900 mb-4">Upcoming Events Calendar</h3>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {['Sun 12', 'Mon 13', 'Tue 14', 'Wed 15', 'Thu 16', 'Fri 17', 'Sat 18', 'Sun 19', 'Mon 20', 'Tue 21', 'Wed 22', 'Thu 23', 'Fri 24', 'Sat 25'].map((day, index) => (
            <button
              key={index}
              className={`flex flex-col items-center justify-center w-16 h-16 rounded-xl flex-shrink-0 ${
                index === 2 || index === 9 ? 'bg-[#F39C12] text-white' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
              } transition-colors`}
            >
              <span className="text-xs opacity-75">{day.split(' ')[0]}</span>
              <span>{day.split(' ')[1]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Event Grid */}
      <div className="grid grid-cols-2 gap-6">
        {allEvents.map((event) => (
          <EventCard 
            key={event.id} 
            event={event}
            onViewDetails={() => setSelectedEvent(event)}
          />
        ))}
      </div>

      {/* Modals */}
      {selectedEvent && (
        <EventDetailsModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onJoinEvent={handleJoinEvent}
        />
      )}
      {showJoinForm && selectedEvent && (
        <JoinEventFormModal
          eventName={selectedEvent.name}
          onClose={handleCloseJoinForm}
          onConfirm={handleConfirmJoin}
        />
      )}
    </>
  );
}

function EventCard({ event, onViewDetails }: { event: Event, onViewDetails: () => void }) {
  return (
    <div className="bg-white rounded-2xl overflow-hidden hover:shadow-lg transition-all cursor-pointer group">
      <div className="relative h-48 bg-gradient-to-br from-[#F39C12] to-[#e67e22] overflow-hidden">
        <ImageWithFallback
          src={event.image}
          alt={event.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 right-3">
          <div className="bg-white rounded-lg px-3 py-2 shadow-md">
            <p className="text-xs text-gray-600">Starts</p>
            <p className="text-gray-900">{event.date.split(' ')[0]} {event.date.split(' ')[1]}</p>
          </div>
        </div>
      </div>
      <div className="p-5">
        <h3 className="text-gray-900 mb-3">{event.name}</h3>
        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-gray-600 text-sm">
            <Calendar size={16} className="text-[#F39C12]" />
            <span>{event.date}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600 text-sm">
            <MapPin size={16} className="text-[#F39C12]" />
            <span>{event.location}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600 text-sm">
            <Users size={16} className="text-[#F39C12]" />
            <span>{event.sellers} sellers participating</span>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="flex-1 px-4 py-2 bg-[#F39C12] text-white rounded-lg hover:bg-[#e67e22] transition-colors" onClick={onViewDetails}>
            View Details
          </button>
          <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
            Interested
          </button>
        </div>
      </div>
    </div>
  );
}