import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { useGoogleMaps, calculateDistance, calculatePrice, type Location } from '../hooks/useGoogleMaps';
import { MapPicker } from './MapPicker';
import { OrderList } from './OrderList';
import { Package, LogOut, Plus, X, AlertCircle } from 'lucide-react';
import type { Database } from '../lib/database.types';

type Order = Database['public']['Tables']['orders']['Row'];

export const CustomerDashboard = () => {
  const { profile, signOut } = useAuth();
  const isGoogleMapsLoaded = useGoogleMaps();
  const [showNewOrder, setShowNewOrder] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  const [pickupLocation, setPickupLocation] = useState<Location | null>(null);
  const [destinationLocation, setDestinationLocation] = useState<Location | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [price, setPrice] = useState<number | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState(profile?.phone || '');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrders();

    const channel = supabase
      .channel('customer-orders')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `customer_id=eq.${profile?.id}`,
        },
        () => {
          fetchOrders();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [profile?.id]);

  useEffect(() => {
    if (pickupLocation && destinationLocation) {
      calculateDistance(pickupLocation, destinationLocation)
        .then((dist) => {
          setDistance(dist);
          setPrice(calculatePrice(dist));
        })
        .catch(() => {
          setError('Gagal menghitung jarak');
        });
    } else {
      setDistance(null);
      setPrice(null);
    }
  }, [pickupLocation, destinationLocation]);

  const fetchOrders = async () => {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('customer_id', profile!.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching orders:', error);
    } else {
      setOrders(data || []);
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!pickupLocation || !destinationLocation) {
      setError('Silakan pilih lokasi pengambilan dan tujuan');
      return;
    }

    if (!customerName.trim() || !customerPhone.trim()) {
      setError('Nama dan nomor telepon wajib diisi');
      return;
    }

    if (distance === null || price === null) {
      setError('Menghitung jarak dan harga...');
      return;
    }

    setLoading(true);

    try {
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert({
          customer_id: profile!.id,
          pickup_address: pickupLocation.address,
          pickup_lat: pickupLocation.lat,
          pickup_lng: pickupLocation.lng,
          destination_address: destinationLocation.address,
          destination_lat: destinationLocation.lat,
          destination_lng: destinationLocation.lng,
          distance_km: distance,
          price: price,
          customer_name: customerName,
          customer_phone: customerPhone,
          notes: notes || null,
          status: 'pending',
        })
        .select()
        .single();

      if (orderError) throw orderError;

      const { data: couriers } = await supabase
        .from('profiles')
        .select('id')
        .eq('role', 'courier')
        .eq('is_online', true);

      if (couriers && couriers.length > 0) {
        const randomCourier = couriers[Math.floor(Math.random() * couriers.length)];

        await supabase
          .from('orders')
          .update({ status: 'assigned', courier_id: randomCourier.id })
          .eq('id', orderData.id);
      }

      setShowNewOrder(false);
      resetForm();
      fetchOrders();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setPickupLocation(null);
    setDestinationLocation(null);
    setDistance(null);
    setPrice(null);
    setCustomerName('');
    setCustomerPhone(profile?.phone || '');
    setNotes('');
    setError('');
  };

  if (!isGoogleMapsLoaded) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Memuat peta...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50">
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-2 rounded-xl">
              <Package className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">EzDrop</h1>
              <p className="text-sm text-gray-600">{profile?.name}</p>
            </div>
          </div>
          <button
            onClick={signOut}
            className="flex items-center gap-2 text-gray-600 hover:text-red-600 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6">
          <button
            onClick={() => setShowNewOrder(true)}
            className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl px-6 py-3 font-semibold hover:from-blue-600 hover:to-blue-700 transition-all duration-300 flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
          >
            <Plus className="w-5 h-5" />
            Pesan Pengiriman Baru
          </button>
        </div>

        <OrderList orders={orders} onRefresh={fetchOrders} userRole="customer" />
      </main>

      {showNewOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <h2 className="text-2xl font-bold text-gray-800">Pesan Pengiriman</h2>
              <button
                onClick={() => {
                  setShowNewOrder(false);
                  resetForm();
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmitOrder} className="p-6 space-y-6">
              <MapPicker
                label="Lokasi Pengambilan"
                placeholder="Cari alamat pengambilan..."
                onLocationSelect={setPickupLocation}
              />

              <MapPicker
                label="Lokasi Tujuan"
                placeholder="Cari alamat tujuan..."
                onLocationSelect={setDestinationLocation}
              />

              {distance !== null && price !== null && (
                <div className="bg-gradient-to-r from-blue-50 to-blue-100 border-2 border-blue-200 rounded-xl p-4">
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Jarak</p>
                      <p className="text-2xl font-bold text-gray-800">
                        {distance.toFixed(2)} km
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Harga</p>
                      <p className="text-2xl font-bold text-blue-600">
                        Rp {price.toLocaleString('id-ID')}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Nama Pengirim
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nama lengkap"
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none transition-colors"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Nomor Telepon
                  </label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none transition-colors"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Catatan (Opsional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Instruksi khusus untuk kurir..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none transition-colors resize-none"
                />
              </div>

              {error && (
                <div className="bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowNewOrder(false);
                    resetForm();
                  }}
                  className="flex-1 bg-gray-200 text-gray-700 rounded-xl px-6 py-3 font-semibold hover:bg-gray-300 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading || !pickupLocation || !destinationLocation}
                  className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl px-6 py-3 font-semibold hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg"
                >
                  {loading ? 'Memproses...' : 'Konfirmasi Pesanan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
