import { useState } from 'react';
import { OrderDetail } from './OrderDetail';
import { CancelOrderModal } from './CancelOrderModal';
import { Package, MapPin, Clock, CheckCircle, XCircle, Truck } from 'lucide-react';
import type { Database } from '../lib/database.types';

type Order = Database['public']['Tables']['orders']['Row'];

interface OrderListProps {
  orders: Order[];
  onRefresh: () => void;
  userRole: 'customer' | 'courier';
}

export const OrderList = ({ orders, onRefresh, userRole }: OrderListProps) => {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [cancellingOrder, setCancellingOrder] = useState<Order | null>(null);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'assigned':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'accepted':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'in_transit':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'completed':
        return 'bg-gray-100 text-gray-800 border-gray-300';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Menunggu Kurir';
      case 'assigned':
        return 'Kurir Ditemukan';
      case 'accepted':
        return 'Diterima Kurir';
      case 'in_transit':
        return 'Dalam Pengiriman';
      case 'completed':
        return 'Selesai';
      case 'cancelled':
        return 'Dibatalkan';
      default:
        return status;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-5 h-5" />;
      case 'assigned':
      case 'accepted':
        return <CheckCircle className="w-5 h-5" />;
      case 'in_transit':
        return <Truck className="w-5 h-5" />;
      case 'completed':
        return <Package className="w-5 h-5" />;
      case 'cancelled':
        return <XCircle className="w-5 h-5" />;
      default:
        return <Package className="w-5 h-5" />;
    }
  };

  if (orders.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
        <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500 text-lg">Belum ada pesanan</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order.id}
            className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow cursor-pointer"
            onClick={() => setSelectedOrder(order)}
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`flex items-center gap-2 px-3 py-1 rounded-full border-2 ${getStatusColor(order.status)}`}>
                {getStatusIcon(order.status)}
                <span className="text-sm font-semibold">{getStatusText(order.status)}</span>
              </div>
              {userRole === 'customer' && order.status === 'pending' && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setCancellingOrder(order);
                  }}
                  className="text-red-600 hover:text-red-700 text-sm font-semibold"
                >
                  Batalkan
                </button>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-start gap-2">
                <MapPin className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-xs text-gray-500 font-semibold">Pengambilan</p>
                  <p className="text-sm text-gray-700">{order.pickup_address}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-xs text-gray-500 font-semibold">Tujuan</p>
                  <p className="text-sm text-gray-700">{order.destination_address}</p>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Jarak</p>
                <p className="text-sm font-semibold text-gray-800">
                  {order.distance_km.toFixed(2)} km
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Harga</p>
                <p className="text-sm font-semibold text-blue-600">
                  Rp {order.price.toLocaleString('id-ID')}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Waktu</p>
                <p className="text-sm font-semibold text-gray-800">
                  {new Date(order.created_at).toLocaleDateString('id-ID', {
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {selectedOrder && (
        <OrderDetail
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onRefresh={onRefresh}
          userRole={userRole}
        />
      )}

      {cancellingOrder && (
        <CancelOrderModal
          order={cancellingOrder}
          onClose={() => setCancellingOrder(null)}
          onSuccess={() => {
            setCancellingOrder(null);
            onRefresh();
          }}
        />
      )}
    </>
  );
};
