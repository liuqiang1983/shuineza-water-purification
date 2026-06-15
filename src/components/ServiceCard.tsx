import { Wrench, RefreshCw, Settings, Droplets, Shield } from 'lucide-react';
import type { Service } from '../types';

const iconMap: Record<string, typeof Wrench> = {
  Wrench,
  RefreshCw,
  Settings,
  Droplets,
  Shield
};

interface ServiceCardProps {
  service: Service;
  onClick?: () => void;
}

export function ServiceCard({ service, onClick }: ServiceCardProps) {
  const Icon = iconMap[service.icon] || Wrench;

  return (
    <button
      onClick={onClick}
      className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-all text-left w-full"
    >
      <div className="flex items-start space-x-3">
        <div className="w-12 h-12 rounded-xl bg-sky-50 flex items-center justify-center flex-shrink-0">
          <Icon className="w-6 h-6 text-sky-500" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-800 mb-1">{service.name}</h3>
          <p className="text-gray-500 text-sm line-clamp-2">{service.description}</p>
          <div className="flex items-center justify-between mt-2">
            <span className="text-gray-400 text-xs">{service.duration}</span>
            <span className={`font-semibold ${service.price === 0 ? 'text-emerald-500' : 'text-sky-500'}`}>
              {service.price === 0 ? '免费' : `¥${service.price}`}
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}
