import { useAuth } from './contexts/AuthContext';
import { Login } from './components/Login';
import { RoleSelection } from './components/RoleSelection';
import { CustomerDashboard } from './components/CustomerDashboard';
import { CourierDashboard } from './components/CourierDashboard';

function App() {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Memuat...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  if (!profile) {
    return <RoleSelection />;
  }

  if (profile.role === 'customer') {
    return <CustomerDashboard />;
  }

  if (profile.role === 'courier') {
    return <CourierDashboard />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center">
      <div className="text-center">
        <p className="text-gray-600">Role tidak valid</p>
      </div>
    </div>
  );
}

export default App;
