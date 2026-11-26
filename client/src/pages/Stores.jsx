import { useEffect, useState } from 'react';
import { request } from '../lib/api';
import Rating from '../components/Rating';

export default function Stores() {
  const [stores, setStores] = useState([]); const [q, setQ] = useState(''); const [error, setError] = useState('');
  const load = () => request(`/stores?q=${encodeURIComponent(q)}`).then(data => setStores(data.stores)).catch(err => setError(err.message));
  useEffect(() => { load(); }, []);
  const rate = async (storeId, value) => { try { await request(`/stores/${storeId}/rating`, { method: 'PUT', body: JSON.stringify({ value }) }); load(); } catch (err) { setError(err.message); } };
  return <section><div className="page-head"><div><p className="eyebrow">Discover</p><h1>Places around you</h1><p className="muted">See what the community has been enjoying lately.</p></div><input className="search" placeholder="Search by name or address" value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && load()} /></div>{error && <div className="alert">{error}</div>}<div className="store-grid">{stores.map(store => <article className="store-card" key={store.id}><div className="store-card-top"><div className="store-initial">{store.name[0]}</div><div><h3>{store.name}</h3><p>{store.address}</p></div></div><div className="store-rating"><div><span className="rating-number">{Number(store.rating).toFixed(1)}</span><span className="muted"> overall</span></div><Rating value={Math.round(Number(store.rating))} /></div><div className="your-rating"><span>Your rating</span><Rating value={store.userRating || 0} editable onChange={value => rate(store.id, value)} /></div></article>)}{!stores.length && <div className="empty">No stores matched your search.</div>}</div></section>;
}
