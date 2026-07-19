import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import client from '../api/client';

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    client.get(`/orders/${id}`).then((res) => setOrder(res.data.order));
  }, [id]);

  if (!order) return <p className="page-status">Loading...</p>;

  return (
    <div className="page">
      <h1>Order {order._id}</h1>
      <p className={`status-badge status-${order.status}`}>{order.status}</p>
      <div className="order-items">
        {order.items.map((item) => (
          <div key={item.product} className="cart-row">
            <span>{item.name}</span>
            <span>x{item.quantity}</span>
            <span>₹{(item.price * item.quantity).toFixed(2)}</span>
          </div>
        ))}
      </div>
      <p><strong>Total: ₹{order.itemsTotal.toFixed(2)}</strong></p>
      <h3>Shipping to</h3>
      <p>
        {order.shippingAddress.line1}, {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
        {order.shippingAddress.postalCode}, {order.shippingAddress.country}
      </p>
    </div>
  );
}
