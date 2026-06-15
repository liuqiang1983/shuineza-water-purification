import { useState } from 'react';
import { Wrench, Calendar, RefreshCw, Bell } from 'lucide-react';
import { Layout } from '../components/Layout';
import { ServiceCard } from '../components/ServiceCard';
import { BookingModal } from '../components/BookingModal';
import { useUserServiceStore } from '../stores/userServiceStore';
import { services } from '../data/mockData';
import type { Service } from '../types';

function ServicePage() {
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const { bookings, subscriptions, devices } = useUserServiceStore();

  const upcomingBookings = bookings.filter(
    (b) => b.status === 'pending' || b.status === 'confirmed'
  );
  const expiringDevices = devices.filter((d) => d.filterRemindDays <= 30);

  return (
    <Layout title="净水服务">
      {/* Header */}
      <section className="relative h-40 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-sky-500 to-emerald-500">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48Y2lyY2xlIGN4PSIzMCIgY3k9IjMwIiByPSIyIi8+PC9nPjwvZz48L3N2Zz4=')] opacity-30" />
        </div>
        <div className="relative h-full flex flex-col items-center justify-center text-white px-4">
          <div className="flex items-center mb-2">
            <Wrench className="w-8 h-8 mr-2" />
            <h1 className="text-2xl font-bold">净水服务</h1>
          </div>
          <p className="text-white/80">专业团队，贴心服务</p>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="px-4 -mt-4">
        <div className="bg-white rounded-xl shadow-md p-4 grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="w-10 h-10 rounded-full bg-sky-50 flex items-center justify-center mx-auto mb-2">
              <Calendar className="w-5 h-5 text-sky-500" />
            </div>
            <p className="text-lg font-bold text-gray-800">{upcomingBookings.length}</p>
            <p className="text-xs text-gray-500">待服务</p>
          </div>
          <div className="text-center">
            <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-2">
              <RefreshCw className="w-5 h-5 text-emerald-500" />
            </div>
            <p className="text-lg font-bold text-gray-800">{subscriptions.filter(s => s.status === 'active').length}</p>
            <p className="text-xs text-gray-500">滤芯订阅</p>
          </div>
          <div className="text-center">
            <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center mx-auto mb-2">
              <Bell className="w-5 h-5 text-orange-500" />
            </div>
            <p className="text-lg font-bold text-gray-800">{expiringDevices.length}</p>
            <p className="text-xs text-gray-500">待换芯</p>
          </div>
        </div>
      </section>

      {/* Service List */}
      <section className="px-4 py-6">
        <h2 className="text-lg font-bold text-gray-800 mb-4">服务项目</h2>
        <div className="space-y-3">
          {services.map((service) => (
            <ServiceCard
              key={service.id}
              service={service}
              onClick={() => setSelectedService(service)}
            />
          ))}
        </div>
      </section>

      {/* Filter Subscription */}
      <section className="px-4 py-4">
        <div className="bg-gradient-to-br from-sky-50 to-emerald-50 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-gray-800">滤芯订阅</h2>
            <span className="text-xs text-emerald-500 bg-emerald-100 px-2 py-1 rounded-full">
              自动配送
            </span>
          </div>
          <p className="text-gray-500 text-sm mb-3">
            订阅滤芯，定期自动配送，省心省力
          </p>
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-white rounded-lg p-3 text-center">
              <p className="text-sm font-medium text-gray-800">月度</p>
              <p className="text-xs text-gray-500">每月配送</p>
            </div>
            <div className="bg-white rounded-lg p-3 text-center border-2 border-sky-500">
              <p className="text-sm font-medium text-sky-500">季度</p>
              <p className="text-xs text-gray-500">每季配送</p>
            </div>
            <div className="bg-white rounded-lg p-3 text-center">
              <p className="text-sm font-medium text-gray-800">年度</p>
              <p className="text-xs text-gray-500">每年配送</p>
            </div>
          </div>
        </div>
      </section>

      {/* Booking Modal */}
      {selectedService && (
        <BookingModal
          service={selectedService}
          isOpen={!!selectedService}
          onClose={() => setSelectedService(null)}
        />
      )}
    </Layout>
  );
}

export default ServicePage;
