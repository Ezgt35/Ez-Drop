import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Package, Bike, ArrowRight } from 'lucide-react';

export const RoleSelection = () => {
  const { user, updateProfile } = useAuth();
  const [selectedRole, setSelectedRole] = useState<'customer' | 'courier' | null>(null);
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedRole) {
      setError('Silakan pilih peran Anda');
      return;
    }

    if (!phone.trim()) {
      setError('Nomor telepon wajib diisi');
      return;
    }

    if (phone.length < 10) {
      setError('Nomor telepon tidak valid');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { error } = await supabase.from('profiles').insert({
        id: user!.id,
        email: user!.email!,
        name: user!.user_metadata.full_name || user!.email!.split('@')[0],
        role: selectedRole,
        phone: phone,
        is_online: selectedRole === 'courier',
      });

      if (error) throw error;

      await updateProfile({ role: selectedRole });
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Selamat Datang di EzDrop! 🎉
          </h1>
          <p className="text-gray-600 text-lg">
            Pilih peran Anda untuk memulai
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <button
              type="button"
              onClick={() => setSelectedRole('customer')}
              className={`bg-white rounded-2xl p-8 shadow-lg transition-all duration-300 transform hover:scale-105 border-4 ${
                selectedRole === 'customer'
                  ? 'border-blue-500 shadow-2xl scale-105'
                  : 'border-transparent hover:border-blue-200'
              }`}
            >
              <div className="flex justify-center mb-4">
                <div className={`p-4 rounded-2xl ${
                  selectedRole === 'customer'
                    ? 'bg-gradient-to-br from-blue-500 to-blue-600'
                    : 'bg-gradient-to-br from-gray-400 to-gray-500'
                }`}>
                  <Package className="w-12 h-12 text-white" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Pelanggan</h3>
              <p className="text-gray-600">
                Kirim paket Anda dengan mudah dan cepat
              </p>
              <ul className="mt-4 text-left space-y-2 text-sm text-gray-600">
                <li>✓ Pesan pengiriman kapan saja</li>
                <li>✓ Lacak paket real-time</li>
                <li>✓ Harga transparan</li>
              </ul>
            </button>

            <button
              type="button"
              onClick={() => setSelectedRole('courier')}
              className={`bg-white rounded-2xl p-8 shadow-lg transition-all duration-300 transform hover:scale-105 border-4 ${
                selectedRole === 'courier'
                  ? 'border-green-500 shadow-2xl scale-105'
                  : 'border-transparent hover:border-green-200'
              }`}
            >
              <div className="flex justify-center mb-4">
                <div className={`p-4 rounded-2xl ${
                  selectedRole === 'courier'
                    ? 'bg-gradient-to-br from-green-500 to-green-600'
                    : 'bg-gradient-to-br from-gray-400 to-gray-500'
                }`}>
                  <Bike className="w-12 h-12 text-white" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Kurir</h3>
              <p className="text-gray-600">
                Dapatkan penghasilan dengan mengantar paket
              </p>
              <ul className="mt-4 text-left space-y-2 text-sm text-gray-600">
                <li>✓ Jadwal fleksibel</li>
                <li>✓ Pendapatan kompetitif</li>
                <li>✓ Area kerja pilihan</li>
              </ul>
            </button>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Nomor Telepon
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="08xxxxxxxxxx"
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none transition-colors"
              required
            />
          </div>

          {error && (
            <div className="mt-4 bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3 rounded-xl">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !selectedRole}
            className="mt-6 w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl px-6 py-4 font-semibold hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
          >
            {loading ? (
              'Memproses...'
            ) : (
              <>
                Lanjutkan
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
