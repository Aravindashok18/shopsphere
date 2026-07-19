import { useEffect, useState } from 'react';
import client from '../api/client';
import ProductCard from '../components/ProductCard';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const params = search ? { search } : {};
    setLoading(true);
    client
      .get('/products', { params })
      .then((res) => setProducts(res.data.products))
      .catch(() => setError('Could not load products'))
      .finally(() => setLoading(false));
  }, [search]);

  return (
    <div className="page">
      <div className="page-header">
        <h1>Browse Products</h1>
        <input
          type="search"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
      </div>

      {loading && <p className="page-status">Loading products...</p>}
      {error && <p className="page-status error">{error}</p>}
      {!loading && !error && products.length === 0 && (
        <p className="page-status">No products found.</p>
      )}

      <div className="product-grid">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </div>
  );
}
