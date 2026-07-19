import { useEffect, useState } from 'react';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';

const emptyForm = { name: '', description: '', price: '', category: '', stock: '' };

export default function SellerDashboard() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  async function loadProducts() {
    const res = await client.get('/products', { params: { limit: 50 } });
    setProducts(res.data.products.filter((p) => p.seller === user.id || p.seller?._id === user.id));
  }

  useEffect(() => {
    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleCreate(e) {
    e.preventDefault();
    setError('');
    try {
      await client.post('/products', {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock)
      });
      setForm(emptyForm);
      loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create product');
    }
  }

  async function handleDelete(id) {
    await client.delete(`/products/${id}`);
    loadProducts();
  }

  return (
    <div className="page">
      <h1>Seller Dashboard</h1>

      <form onSubmit={handleCreate} className="form">
        <h2>Add a product</h2>
        <input placeholder="Name" value={form.name} onChange={(e) => updateField('name', e.target.value)} required />
        <input placeholder="Description" value={form.description} onChange={(e) => updateField('description', e.target.value)} required />
        <input placeholder="Category" value={form.category} onChange={(e) => updateField('category', e.target.value)} required />
        <input type="number" min="0" step="0.01" placeholder="Price" value={form.price} onChange={(e) => updateField('price', e.target.value)} required />
        <input type="number" min="0" placeholder="Stock" value={form.stock} onChange={(e) => updateField('stock', e.target.value)} required />
        {error && <p className="page-status error">{error}</p>}
        <button type="submit">Add Product</button>
      </form>

      <h2>Your products</h2>
      <div className="order-list">
        {products.map((product) => (
          <div key={product._id} className="order-row">
            <span>{product.name}</span>
            <span>₹{product.price.toFixed(2)}</span>
            <span>{product.stock} in stock</span>
            <button onClick={() => handleDelete(product._id)} className="link-button">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
