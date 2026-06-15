import { useState } from 'react';
import { X, Calendar, MapPin, User, Phone, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import type { Service, Booking } from '../types';
import { timeSlots } from '../data/mockData';
import { useUserServiceStore } from '../stores/userServiceStore';

interface BookingModalProps {
  service: Service;
  isOpen: boolean;
  onClose: () => void;
}

export function BookingModal({ service, isOpen, onClose }: BookingModalProps) {
  const { addBooking, bookings } = useUserServiceStore();
  const [step, setStep] = useState(1);
  const [showSuccess, setShowSuccess] = useState(false);
  const [conflictError, setConflictError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    address: '',
    contactName: '',
    contactPhone: '',
    scheduledDate: '',
    scheduledTime: timeSlots[0]
  });

  if (!isOpen) return null;

  const handleSubmit = () => {
    // 提交前检测时段冲突：同一天+同服务类型+时间段重叠
    setConflictError(null);
    if (formData.scheduledDate && formData.scheduledTime) {
      const selectedDateTime = new Date(`${formData.scheduledDate} ${formData.scheduledTime}`).getTime();
      const hasConflict = bookings.some(booking => {
        // 只检查待确认和已确认的预约
        if (booking.status !== 'pending' && booking.status !== 'confirmed') return false;
        // 同服务类型
        if (booking.serviceType !== service.id) return false;
        // 时间段重叠（1小时内算冲突）
        const timeDiff = Math.abs(booking.bookingTime - selectedDateTime);
        return timeDiff < 3600000;
      });
      if (hasConflict) {
        setConflictError('该时段已被预约，请选择其他时间');
        return;
      }
    }

    // 使用用户选择的预约时间，而非当前时间
    const scheduledTimestamp = formData.scheduledDate && formData.scheduledTime
      ? new Date(`${formData.scheduledDate} ${formData.scheduledTime}`).getTime()
      : Date.now();

    const booking = {
      id: `booking-${Date.now()}`,
      userId: 'user-1', // 默认用户ID
      serviceType: service.id,
      serviceName: service.name,
      address: formData.address,
      bookingTime: scheduledTimestamp,
      status: 'pending' as const,
      createdAt: Date.now()
    };
    addBooking(booking as Booking);
    setShowSuccess(true);
    setConflictError(null);
    setTimeout(() => {
      setShowSuccess(false);
      onClose();
      setStep(1);
      setFormData({
        address: '',
        contactName: '',
        contactPhone: '',
        scheduledDate: '',
        scheduledTime: timeSlots[0]
      });
    }, 2000);
  };

  // 获取未来7天的日期
  const getAvailableDates = () => {
    const dates = [];
    for (let i = 1; i <= 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      dates.push({
        value: date.toISOString().split('T')[0],
        label: i === 1 ? '明天' : i === 2 ? '后天' : `${date.getMonth() + 1}月${date.getDate()}日`
      });
    }
    return dates;
  };

  if (showSuccess) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white rounded-2xl p-8 text-center">
          <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-800 mb-2">预约成功！</h3>
          <p className="text-gray-500">我们会尽快与您联系确认</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end lg:items-center justify-center z-50">
      <div className="bg-white rounded-t-2xl lg:rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b px-4 py-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800">{service.name}</h2>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress */}
        <div className="px-4 py-3 border-b">
          <div className="flex items-center justify-center space-x-4">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                    step >= s
                      ? 'bg-sky-500 text-white'
                      : 'bg-gray-200 text-gray-500'
                  }`}
                >
                  {s}
                </div>
                {s < 3 && (
                  <div
                    className={`w-12 h-1 ${
                      step > s ? 'bg-sky-500' : 'bg-gray-200'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-around text-xs text-gray-500 mt-2">
            <span>填写地址</span>
            <span>选择时间</span>
            <span>确认提交</span>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          {/* Step 1: Address */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="flex items-center text-gray-700 text-sm font-medium mb-2">
                  <MapPin className="w-4 h-4 mr-1" />
                  服务地址
                </label>
                <textarea
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="请输入详细地址"
                  className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-sky-500 resize-none"
                  rows={3}
                />
              </div>
              <div>
                <label className="flex items-center text-gray-700 text-sm font-medium mb-2">
                  <User className="w-4 h-4 mr-1" />
                  联系人
                </label>
                <input
                  type="text"
                  autoComplete="name"
                  value={formData.contactName}
                  onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                  placeholder="请输入联系人姓名"
                  className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-sky-500 min-h-[44px]"
                />
              </div>
              <div>
                <label className="flex items-center text-gray-700 text-sm font-medium mb-2">
                  <Phone className="w-4 h-4 mr-1" />
                  联系电话
                </label>
                <input
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  value={formData.contactPhone}
                  onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                  placeholder="请输入联系电话"
                  className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-sky-500 min-h-[44px]"
                />
              </div>
            </div>
          )}

          {/* Step 2: Time */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <label className="flex items-center text-gray-700 text-sm font-medium mb-2">
                  <Calendar className="w-4 h-4 mr-1" />
                  选择日期
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {getAvailableDates().map((date) => (
                    <button
                      key={date.value}
                      onClick={() => setFormData({ ...formData, scheduledDate: date.value })}
                      className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                        formData.scheduledDate === date.value
                          ? 'bg-sky-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {date.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="flex items-center text-gray-700 text-sm font-medium mb-2">
                  <Clock className="w-4 h-4 mr-1" />
                  选择时间段
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {timeSlots.map((time) => (
                    <button
                      key={time}
                      onClick={() => setFormData({ ...formData, scheduledTime: time })}
                      className={`py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                        formData.scheduledTime === time
                          ? 'bg-sky-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Confirm */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-500">服务项目</span>
                  <span className="font-medium text-gray-800">{service.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">服务地址</span>
                  <span className="font-medium text-gray-800 text-right max-w-[60%]">{formData.address}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">联系人</span>
                  <span className="font-medium text-gray-800">{formData.contactName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">联系电话</span>
                  <span className="font-medium text-gray-800">{formData.contactPhone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">预约时间</span>
                  <span className="font-medium text-gray-800">{formData.scheduledDate} {formData.scheduledTime}</span>
                </div>
                <div className="border-t pt-3 flex justify-between">
                  <span className="text-gray-500">服务费用</span>
                  <span className={`font-bold ${service.price === 0 ? 'text-emerald-500' : 'text-sky-500'}`}>
                    {service.price === 0 ? '免费' : `¥${service.price}`}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-white border-t px-4 py-3">
          <div className="flex space-x-3">
            {step > 1 && (
              <button
                onClick={() => setStep(step - 1)}
                className="flex-1 py-3 rounded-xl border border-gray-300 text-gray-700 font-medium"
              >
                上一步
              </button>
            )}
            <button
              onClick={() => {
                if (step < 3) {
                  setStep(step + 1);
                } else {
                  handleSubmit();
                }
              }}
              disabled={
                (step === 1 && (!formData.address || !formData.contactName || !formData.contactPhone)) ||
                (step === 2 && !formData.scheduledDate)
              }
              className="flex-1 py-3 rounded-xl bg-sky-500 text-white font-medium disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {step === 3 ? '确认预约' : '下一步'}
            </button>
          </div>
          {/* 时段冲突错误提示 */}
          {conflictError && (
            <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-600">{conflictError}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
