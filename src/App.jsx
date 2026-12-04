import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import products from './products.json';
import { selectProducts } from './catalog';
import './style.css';

const initial = { query: '', category: 'Toate', maxPrice: '', available: false, order: '' };
const money = amount => amount + ' MDL';

function Filters({ filters, setFilters }) {
  const change = (key, value) => setFilters(current => ({ ...current, [key]: value }));
  return <section className="filters" aria-label="Filtre catalog">
    <label>Caută după nume<input type="search" value={filters.query} onChange={e => change('query', e.target.value)} /></label>
    <label>Categorie<select value={filters.category} onChange={e => change('category', e.target.value)}>
      {['Toate', 'Hârtie', 'Scris', 'Accesorii'].map(c => <option key={c}>{c}</option>)}
    </select></label>
    <label>Preț maxim (MDL)<input type="number" min="0" value={filters.maxPrice} onChange={e => change('maxPrice', e.target.value)} /></label>
    <label>Ordine<select value={filters.order} onChange={e => change('order', e.target.value)}>
      <option value="">Ordinea colecției</option><option value="asc">Preț crescător</option><option value="desc">Preț descrescător</option>
    </select></label>
    <label className="check"><input type="checkbox" checked={filters.available} onChange={e => change('available', e.target.checked)} /> Doar în stoc</label>
    <button onClick={() => setFilters({ ...initial })}>Resetează filtrele</button>
  </section>;
}

function CartView({ cart }) {
  const lines = products.filter(p => cart[p.id]);
  if (!lines.length) return <p>Coșul este gol.</p>;
  const total = lines.reduce((sum, p) => sum + p.price * cart[p.id], 0);
  return <>
    <ul className="cart">
      {lines.map(p => <li key={p.id}>
        <span className="cart-name">{p.name}</span>
        <span>{cart[p.id]} buc.</span>
        <span>{money(p.price)} / buc.</span>
        <strong>{money(p.price * cart[p.id])}</strong>
      </li>)}
    </ul>
    <p className="cart-total">Total: <strong>{money(total)}</strong></p>
  </>;
}

function App() {
  const [filters, setFilters] = useState(initial);
  const [detail, setDetail] = useState(null);
  const [page, setPage] = useState('catalog');
  const [cart, setCart] = useState({});
  const visible = selectProducts(products, filters);
  const cartCount = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  const remaining = product => product.stock - (cart[product.id] || 0);

  function addToCart(product) {
    if (!product.stock) return;
    setCart(current => {
      const qty = current[product.id] || 0;
      if (qty >= product.stock) return current;
      return { ...current, [product.id]: qty + 1 };
    });
  }

  return <><header><strong>Fila Studio</strong><nav>
    <button onClick={() => { setPage('catalog'); setDetail(null); }}>Catalog</button>
    <button onClick={() => setPage('cart')}>Coș ({cartCount})</button>
  </nav></header><main>
  {page === 'cart' ? <><h1>Coșul meu</h1><CartView cart={cart} /></> :
    detail ? <><button onClick={() => setDetail(null)}>← Înapoi la catalog</button>
      <h1>{detail.name}</h1><article><div className="art">{detail.icon}</div>
      <p>Cod produs: {detail.id}</p><p>{detail.category} · Stoc: {detail.stock} buc.</p>
      <strong>{money(detail.price)}</strong>
      <button disabled={!detail.stock || remaining(detail) <= 0} onClick={() => addToCart(detail)}>Adaugă în coș</button></article></> :
    <><h1>Papetărie</h1><Filters filters={filters} setFilters={setFilters}/>
      <p aria-live="polite">{visible.length} produse găsite</p>
      {!visible.length && <p>Niciun produs pentru selecția curentă.</p>}
      <section className="grid">{visible.map(p => <article key={p.id}>
        <div className="art" aria-hidden="true">{p.icon}</div><small>{p.category} · {p.id}</small>
        <h2>{p.name}</h2><p>{p.stock ? p.stock + ' buc. în stoc' : 'Stoc epuizat'}</p>
        <strong>{money(p.price)}</strong><div className="actions"><button onClick={() => setDetail(p)}>Detalii</button>
        <button disabled={!p.stock || remaining(p) <= 0} onClick={() => addToCart(p)}>Adaugă în coș</button></div>
      </article>)}</section></>}
  </main></>;
}
createRoot(document.getElementById('root')).render(<App/>);