import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Auth from './pages/Auth';
import Stores from './pages/Stores';
import Owner from './pages/Owner';
import { AdminOverview, AdminStores, AdminUsers } from './pages/Admin';
import Settings from './pages/Settings';

function Home() { const { user } = useAuth(); return <Navigate to={user?.role === 'ADMIN' ? '/admin' : user?.role === 'OWNER' ? '/owner' : '/stores'} replace />; }
export default function App() { return <Routes><Route path="/login" element={<Auth mode="login" />} /><Route path="/register" element={<Auth mode="register" />} /><Route element={<ProtectedRoute />}><Route element={<Layout />}><Route path="/" element={<Home />} /><Route path="/settings" element={<Settings />} /><Route element={<ProtectedRoute roles={['USER']} />}><Route path="/stores" element={<Stores />} /></Route><Route element={<ProtectedRoute roles={['ADMIN']} />}><Route path="/admin" element={<AdminOverview />} /><Route path="/admin/users" element={<AdminUsers />} /><Route path="/admin/stores" element={<AdminStores />} /></Route><Route element={<ProtectedRoute roles={['OWNER']} />}><Route path="/owner" element={<Owner />} /></Route></Route></Route></Routes>; }
