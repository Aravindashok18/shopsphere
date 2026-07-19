import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import client from '../api/client';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    client
      .get('/orders/mine')
      .then((res) => setOrders(res.data.orders))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="page-status">Loading orders...</p>;

  return (
    <div className="page">
      <h1>Your Orders</h1>
      {orders.length === 0 && <p className="page-status">No orders yet.</p>}
      <div className="order-list">
        {orders.map((order) => (
          <Link key={order._id} to={`/orders/${order._id}`} className="order-row">
            <span>{order._id}</span>
            <span className={`status-badge status-${order.status}`}>{order.status}</span>
            <span>₹{order.itemsTotal.toFixed(2)}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
