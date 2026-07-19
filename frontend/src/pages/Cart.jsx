import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function Cart() {
  const { cart, total, updateItem, removeItem } = useCart();
  const navigate = useNavigate();

  if (cart.items.length === 0) {
    return (
      <div className="page">
        <h1>Your Cart</h1>
        <p className="page-status">Your cart is empty. <Link to="/">Browse products</Link></p>
      </div>
    );
  }

  return (
    <div className="page">
      <h1>Your Cart</h1>
      <div className="cart-list">
        {cart.items.map((item) => (
          <div key={item.product._id} className="cart-row">
            <span>{item.product.name}</span>
            <input
              type="number"
              min="0"
              value={item.quantity}
              onChange={(e) => updateItem(item.product._id, Number(e.target.value))}
            />
            <span>₹{(item.priceAtAdd * item.quantity).toFixed(2)}</span>
            <button onClick={() => removeItem(item.product._id)} className="link-button">
              Remove
            </button>
          </div>
        ))}
      </div>
      <div className="cart-summary">
        <strong>Total: ₹{total.toFixed(2)}</strong>
        <button onClick={() => navigate('/checkout')}>Proceed to Checkout</button>
      </div>
    </div>
  );
}
