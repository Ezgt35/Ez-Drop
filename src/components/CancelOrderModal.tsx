import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { X, AlertCircle } from 'lucide-react';
import type { Database } from '../lib/database.types';

type Order = Database['public']['Tables']['orders']['Row'];

interface CancelOrderModalProps {
  order: Order;
  onClose: () => void;
  onSuccess: () => void;
}

export const CancelOrderModal = ({ order, onClose, onSuccess }: CancelOrderModalProps) => {
  const { profile } = useAuth();
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCancel = async (e: React.FormEvent) => {
    e.preventDefault();

    if (reason.trim().length < 10) {
      setError('Alasan pembatalan minimal 10 karakter');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await supabase
        .from('orders')
        .update({ status: 'cancelled' })
        .eq('id', order.id);

      await supabase.from('order_cancellations').insert({
        order_id: order.id,
        customer_id: profile!.id,
        reason: reason.trim(),
      });

      onSuccess();
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-800">Batalkan Pesanan</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleCancel} className="p-6 space-y-4">
          <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-yellow-800">
              <p className="font-semibold mb-1">Perhatian!</p>
              <p>Pesanan yang sudah diterima kurir tidak dapat dibatalkan.</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Alasan Pembatalan *
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Jelaskan alasan Anda membatalkan pesanan ini (minimal 10 karakter)..."
              rows={4}
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-red-500 focus:outline-none transition-colors resize-none"
              required
              minLength={10}
            />
            <p className="text-xs text-gray-500 mt-1">
              {reason.length}/10 karakter minimum
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
              {error}
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-200 text-gray-700 rounded-xl px-4 py-3 font-semibold hover:bg-gray-300 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading || reason.trim().length < 10}
              className="flex-1 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl px-4 py-3 font-semibold hover:from-red-600 hover:to-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? 'Memproses...' : 'Batalkan Pesanan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
