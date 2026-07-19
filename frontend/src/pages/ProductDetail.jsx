import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addItem } = useCart();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');

  useEffect(() => {
    client.get(`/products/${id}`).then((res) => setProduct(res.data.product));
  }, [id]);

  async function handleAddToCart() {
    if (!user) {
      navigate('/login');
      return;
    }
    await addItem(product._id, quantity);
    setMessage('Added to cart');
  }

  if (!product) return <p className="page-status">Loading...</p>;

  return (
    <div className="page product-detail">
      <div className="product-image-placeholder large">
        {product.images?.[0] ? (
          <img src={product.images[0]} alt={product.name} />
        ) : (
          <span>{product.name.charAt(0)}</span>
        )}
      </div>
      <div>
        <h1>{product.name}</h1>
        <p className="product-category">{product.category}</p>
        <p className="product-price large">₹{product.price.toFixed(2)}</p>
        <p>{product.description}</p>
        <p>{product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}</p>

        <div className="quantity-row">
          <input
            type="number"
            min="1"
            max={product.stock}
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
          />
          <button onClick={handleAddToCart} disabled={product.stock === 0}>
            Add to Cart
          </button>
        </div>
        {message && <p className="page-status success">{message}</p>}
      </div>
    </div>
  );
}
