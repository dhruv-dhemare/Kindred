import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = user.role === 'ADMIN' ? [['/admin', 'Overview'], ['/admin/users', 'People'], ['/admin/stores', 'Stores'], ['/settings', 'Account']] : user.role === 'OWNER' ? [['/owner', 'My store'], ['/settings', 'Account']] : [['/stores', 'Discover'], ['/settings', 'Account']];
  return <div className="shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark">k</span><span>kindred</span></div>
      <div className="user-card"><span className="avatar">{user.name[0]}</span><div><strong>{user.name}</strong><small>{user.role.toLowerCase()}</small></div></div>
      <nav>{links.map(([to, label]) => <NavLink key={to} to={to} end={to === '/admin' || to === '/owner'}>{label}</NavLink>)}</nav>
      <div className="sidebar-bottom"><button className="button ghost" onClick={() => { logout(); navigate('/login'); }}>Sign out</button></div>
    </aside>
    <main className="main"><Outlet /></main>
  </div>;
}
