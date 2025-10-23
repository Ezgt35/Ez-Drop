import { useState, useEffect } from 'react';
import { MapPin, Package, Clock, CheckCircle, XCircle } from 'lucide-react';
import type { Database } from '../lib/database.types';

type Order = Database['public']['Tables']['orders']['Row'];

interface OrderNotificationProps {
  order: Order;
  onAccept: (orderId: string) => void;
  onReject: (orderId: string) => void;
}

export const OrderNotification = ({ order, onAccept, onReject }: OrderNotificationProps) => {
  const [timeLeft, setTimeLeft] = useState(30);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (timeLeft === 0) {
      handleReject();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const handleAccept = async () => {
    setProcessing(true);
    await onAccept(order.id);
  };

  const handleReject = async () => {
    setProcessing(true);
    await onReject(order.id);
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl border-4 border-green-400 p-6 animate-pulse-slow">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="bg-green-100 p-2 rounded-lg">
            <Package className="w-6 h-6 text-green-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-800">Pesanan Baru!</h3>
        </div>
        <div className="flex items-center gap-2 bg-yellow-100 px-3 py-1 rounded-full">
          <Clock className="w-4 h-4 text-yellow-600" />
          <span className="text-sm font-semibold text-yellow-800">{timeLeft}s</span>
        </div>
      </div>

      <div className="space-y-3 mb-6">
        <div className="flex items-start gap-2">
          <MapPin className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-xs text-gray-500 font-semibold">Lokasi Pengambilan</p>
            <p className="text-sm text-gray-700">{order.pickup_address}</p>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <MapPin className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-xs text-gray-500 font-semibold">Lokasi Tujuan</p>
            <p className="text-sm text-gray-700">{order.destination_address}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6 bg-gray-50 rounded-xl p-4">
        <div className="text-center">
          <p className="text-xs text-gray-500 mb-1">Jarak</p>
          <p className="text-lg font-bold text-gray-800">{order.distance_km.toFixed(2)} km</p>
        </div>
        <div className="text-center">
          <p className="text-xs text-gray-500 mb-1">Pendapatan</p>
          <p className="text-lg font-bold text-green-600">
            Rp {order.price.toLocaleString('id-ID')}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={handleReject}
          disabled={processing}
          className="flex items-center justify-center gap-2 bg-red-100 text-red-700 rounded-xl px-4 py-3 font-semibold hover:bg-red-200 disabled:opacity-50 transition-colors"
        >
          <XCircle className="w-5 h-5" />
          Tolak
        </button>
        <button
          onClick={handleAccept}
          disabled={processing}
          className="flex items-center justify-center gap-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl px-4 py-3 font-semibold hover:from-green-600 hover:to-green-700 disabled:opacity-50 transition-all shadow-lg"
        >
          <CheckCircle className="w-5 h-5" />
          Terima
        </button>
      </div>
    </div>
  );
};
