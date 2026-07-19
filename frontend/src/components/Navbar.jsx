import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="navbar">
      <Link to="/" className="brand">ShopSphere</Link>
      <nav className="nav-links">
        <Link to="/">Products</Link>
        {user && <Link to="/orders">Orders</Link>}
        {user && ['seller', 'admin'].includes(user.role) && <Link to="/seller">Seller Dashboard</Link>}
        <Link to="/cart" className="cart-link">Cart ({itemCount})</Link>
        {user ? (
          <>
            <span className="user-name">Hi, {user.name}</span>
            <button onClick={handleLogout} className="link-button">Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </nav>
    </header>
  );
}
