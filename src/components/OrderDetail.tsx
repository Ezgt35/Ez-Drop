import { useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import { X, MapPin, User, Phone, FileText, Navigation } from 'lucide-react';
import type { Database } from '../lib/database.types';

type Order = Database['public']['Tables']['orders']['Row'];

interface OrderDetailProps {
  order: Order;
  onClose: () => void;
  onRefresh: () => void;
  userRole: 'customer' | 'courier';
}

export const OrderDetail = ({ order, onClose, onRefresh, userRole }: OrderDetailProps) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState(order.status);

  useEffect(() => {
    if (!mapRef.current || !window.google) return;

    const map = new google.maps.Map(mapRef.current, {
      center: { lat: order.pickup_lat, lng: order.pickup_lng },
      zoom: 13,
      mapTypeControl: false,
      streetViewControl: false,
    });

    const pickupMarker = new google.maps.Marker({
      position: { lat: order.pickup_lat, lng: order.pickup_lng },
      map: map,
      title: 'Lokasi Pengambilan',
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        scale: 10,
        fillColor: '#3B82F6',
        fillOpacity: 1,
        strokeColor: '#FFFFFF',
        strokeWeight: 2,
      },
    });

    const destinationMarker = new google.maps.Marker({
      position: { lat: order.destination_lat, lng: order.destination_lng },
      map: map,
      title: 'Lokasi Tujuan',
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        scale: 10,
        fillColor: '#EF4444',
        fillOpacity: 1,
        strokeColor: '#FFFFFF',
        strokeWeight: 2,
      },
    });

    const directionsService = new google.maps.DirectionsService();
    const directionsRenderer = new google.maps.DirectionsRenderer({
      map: map,
      suppressMarkers: true,
      polylineOptions: {
        strokeColor: '#3B82F6',
        strokeWeight: 4,
      },
    });

    directionsService.route(
      {
        origin: { lat: order.pickup_lat, lng: order.pickup_lng },
        destination: { lat: order.destination_lat, lng: order.destination_lng },
        travelMode: google.maps.TravelMode.DRIVING,
      },
      (result, status) => {
        if (status === 'OK' && result) {
          directionsRenderer.setDirections(result);
        }
      }
    );

    return () => {
      pickupMarker.setMap(null);
      destinationMarker.setMap(null);
      directionsRenderer.setMap(null);
    };
  }, [order]);

  const handleUpdateStatus = async (newStatus: string) => {
    try {
      await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', order.id);

      setStatus(newStatus as any);
      onRefresh();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const showCustomerInfo = userRole === 'courier' && ['accepted', 'in_transit', 'completed'].includes(status);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <h2 className="text-2xl font-bold text-gray-800">Detail Pesanan</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div
            ref={mapRef}
            className="w-full h-80 rounded-xl overflow-hidden shadow-lg border-2 border-gray-200"
          />

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <MapPin className="w-5 h-5 text-blue-600" />
                  <h3 className="font-semibold text-gray-800">Lokasi Pengambilan</h3>
                </div>
                <p className="text-gray-600 text-sm ml-7">{order.pickup_address}</p>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <MapPin className="w-5 h-5 text-red-600" />
                  <h3 className="font-semibold text-gray-800">Lokasi Tujuan</h3>
                </div>
                <p className="text-gray-600 text-sm ml-7">{order.destination_address}</p>
              </div>

              {order.notes && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <FileText className="w-5 h-5 text-gray-600" />
                    <h3 className="font-semibold text-gray-800">Catatan</h3>
                  </div>
                  <p className="text-gray-600 text-sm ml-7">{order.notes}</p>
                </div>
              )}
            </div>

            <div className="space-y-4">
              {showCustomerInfo && (
                <>
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <User className="w-5 h-5 text-gray-600" />
                      <h3 className="font-semibold text-gray-800">Nama Pelanggan</h3>
                    </div>
                    <p className="text-gray-600 text-sm ml-7">{order.customer_name}</p>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Phone className="w-5 h-5 text-gray-600" />
                      <h3 className="font-semibold text-gray-800">Nomor Telepon</h3>
                    </div>
                    <a
                      href={`tel:${order.customer_phone}`}
                      className="text-blue-600 hover:text-blue-700 text-sm ml-7 underline"
                    >
                      {order.customer_phone}
                    </a>
                  </div>

                  <a
                    href={`https://www.google.com/maps/dir/?api=1&origin=${order.pickup_lat},${order.pickup_lng}&destination=${order.destination_lat},${order.destination_lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-blue-100 text-blue-700 rounded-xl px-4 py-3 font-semibold hover:bg-blue-200 transition-colors"
                  >
                    <Navigation className="w-5 h-5" />
                    Buka Navigasi
                  </a>
                </>
              )}

              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Jarak:</span>
                    <span className="font-semibold text-gray-800">
                      {order.distance_km.toFixed(2)} km
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Harga:</span>
                    <span className="font-bold text-blue-600 text-lg">
                      Rp {order.price.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Metode Pembayaran:</span>
                    <span className="font-semibold text-gray-800">Cash (COD)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {userRole === 'courier' && status === 'accepted' && (
            <button
              onClick={() => handleUpdateStatus('in_transit')}
              className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl px-6 py-4 font-semibold hover:from-blue-600 hover:to-blue-700 transition-all shadow-lg"
            >
              Mulai Pengiriman
            </button>
          )}

          {userRole === 'courier' && status === 'in_transit' && (
            <button
              onClick={() => handleUpdateStatus('completed')}
              className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl px-6 py-4 font-semibold hover:from-green-600 hover:to-green-700 transition-all shadow-lg"
            >
              Selesaikan Pengiriman
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
