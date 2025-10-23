import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { OrderList } from './OrderList';
import { OrderNotification } from './OrderNotification';
import { Package, LogOut, ToggleLeft, ToggleRight } from 'lucide-react';
import type { Database } from '../lib/database.types';

type Order = Database['public']['Tables']['orders']['Row'];

export const CourierDashboard = () => {
  const { profile, signOut, updateProfile } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [pendingOrders, setPendingOrders] = useState<Order[]>([]);
  const [isOnline, setIsOnline] = useState(profile?.is_online || false);

  useEffect(() => {
    fetchOrders();
    fetchPendingOrders();

    const ordersChannel = supabase
      .channel('courier-orders')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `courier_id=eq.${profile?.id}`,
        },
        () => {
          fetchOrders();
        }
      )
      .subscribe();

    const pendingChannel = supabase
      .channel('courier-pending-orders')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'orders',
        },
        (payload) => {
          if (
            payload.new.status === 'assigned' &&
            payload.new.courier_id === profile?.id
          ) {
            fetchPendingOrders();
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
        },
        (payload) => {
          if (
            payload.new.status === 'assigned' &&
            payload.new.courier_id === profile?.id
          ) {
            fetchPendingOrders();
          } else {
            setPendingOrders((prev) =>
              prev.filter((order) => order.id !== payload.new.id)
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(ordersChannel);
      supabase.removeChannel(pendingChannel);
    };
  }, [profile?.id]);

  const fetchOrders = async () => {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('courier_id', profile!.id)
      .in('status', ['accepted', 'in_transit', 'completed'])
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching orders:', error);
    } else {
      setOrders(data || []);
    }
  };

  const fetchPendingOrders = async () => {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('courier_id', profile!.id)
      .eq('status', 'assigned');

    if (error) {
      console.error('Error fetching pending orders:', error);
    } else {
      setPendingOrders(data || []);
    }
  };

  const toggleOnlineStatus = async () => {
    const newStatus = !isOnline;
    setIsOnline(newStatus);

    try {
      await updateProfile({ is_online: newStatus });
    } catch (error) {
      console.error('Error updating online status:', error);
      setIsOnline(!newStatus);
    }
  };

  const handleAcceptOrder = async (orderId: string) => {
    try {
      await supabase
        .from('orders')
        .update({ status: 'accepted' })
        .eq('id', orderId);

      fetchOrders();
      fetchPendingOrders();
    } catch (error) {
      console.error('Error accepting order:', error);
    }
  };

  const handleRejectOrder = async (orderId: string) => {
    try {
      const { data: order } = await supabase
        .from('orders')
        .select('*')
        .eq('id', orderId)
        .single();

      if (!order) return;

      const { data: otherCouriers } = await supabase
        .from('profiles')
        .select('id')
        .eq('role', 'courier')
        .eq('is_online', true)
        .neq('id', profile!.id);

      if (otherCouriers && otherCouriers.length > 0) {
        const randomCourier = otherCouriers[Math.floor(Math.random() * otherCouriers.length)];

        await supabase
          .from('orders')
          .update({ courier_id: randomCourier.id })
          .eq('id', orderId);
      } else {
        await supabase
          .from('orders')
          .update({ status: 'cancelled', courier_id: null })
          .eq('id', orderId);

        await supabase.from('order_cancellations').insert({
          order_id: orderId,
          customer_id: order.customer_id,
          reason: 'Tidak ada kurir yang tersedia',
        });
      }

      fetchPendingOrders();
    } catch (error) {
      console.error('Error rejecting order:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50">
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-green-500 to-green-600 p-2 rounded-xl">
              <Package className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">EzDrop Kurir</h1>
              <p className="text-sm text-gray-600">{profile?.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={toggleOnlineStatus}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold transition-all duration-300 ${
                isOnline
                  ? 'bg-green-100 text-green-700 hover:bg-green-200'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {isOnline ? (
                <>
                  <ToggleRight className="w-6 h-6" />
                  <span className="hidden sm:inline">Online</span>
                </>
              ) : (
                <>
                  <ToggleLeft className="w-6 h-6" />
                  <span className="hidden sm:inline">Offline</span>
                </>
              )}
            </button>
            <button
              onClick={signOut}
              className="flex items-center gap-2 text-gray-600 hover:text-red-600 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {!isOnline && (
          <div className="mb-6 bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4 text-center">
            <p className="text-yellow-800 font-semibold">
              Anda sedang offline. Aktifkan status online untuk menerima pesanan.
            </p>
          </div>
        )}

        {pendingOrders.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Pesanan Masuk</h2>
            <div className="space-y-4">
              {pendingOrders.map((order) => (
                <OrderNotification
                  key={order.id}
                  order={order}
                  onAccept={handleAcceptOrder}
                  onReject={handleRejectOrder}
                />
              ))}
            </div>
          </div>
        )}

        <h2 className="text-2xl font-bold text-gray-800 mb-4">Pesanan Saya</h2>
        <OrderList orders={orders} onRefresh={fetchOrders} userRole="courier" />
      </main>
    </div>
  );
};
