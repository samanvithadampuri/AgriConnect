
import React, { useState, useEffect, useCallback } from 'react';
import './FarmerDashboard.css';
import AddProduct from './AddProduct';

function FarmerDashboard({ onLogout, farmer }) {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  const [productsLoading, setProductsLoading] = useState(false);
  const [productsError, setProductsError] = useState('');

  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState('');

  const [updatingOrder, setUpdatingOrder] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [savingProduct, setSavingProduct] = useState(false);

  const [editForm, setEditForm] = useState({
    name: '',
    category: '',
    quantity: '',
    price: '',
    description: ''
  });

  const PRODUCT_API = 'http://localhost:5000/api/products';
  const ORDER_API = 'http://localhost:5000/api/orders';

  // =====================================
  // FETCH FARMER PRODUCTS
  // =====================================
  const fetchFarmerProducts = useCallback(async () => {
    if (!farmer?.id) return;

    try {
      setProductsLoading(true);
      setProductsError('');

      const response = await fetch(
        `${PRODUCT_API}/farmer/${farmer.id}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch products');
      }

      setProducts(data.products || []);

    } catch (error) {
      console.error('Fetch products error:', error);
      setProductsError(error.message);
    } finally {
      setProductsLoading(false);
    }
  }, [farmer?.id]);

  // =====================================
  // FETCH FARMER ORDERS
  // =====================================
  const fetchFarmerOrders = useCallback(async () => {
    if (!farmer?.id) {
      setOrdersError('Farmer information not found. Please login again.');
      return;
    }

    try {
      setOrdersLoading(true);
      setOrdersError('');

      const response = await fetch(
        `${ORDER_API}/farmer/${farmer.id}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch orders');
      }

      setOrders(data.orders || []);

    } catch (error) {
      console.error('Fetch orders error:', error);
      setOrdersError(error.message);
    } finally {
      setOrdersLoading(false);
    }
  }, [farmer?.id]);

  // LOAD PRODUCTS AND ORDERS WHEN DASHBOARD OPENS
  useEffect(() => {
    fetchFarmerProducts();
    fetchFarmerOrders();
  }, [fetchFarmerProducts, fetchFarmerOrders]);

  // =====================================
  // ADD PRODUCT CALLBACK
  // =====================================
  const handleAddProduct = () => {
    fetchFarmerProducts();
  };

  // =====================================
  // DELETE PRODUCT
  // =====================================
  const handleDeleteProduct = async (productId) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this product?'
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `${PRODUCT_API}/${productId}?farmerId=${farmer.id}`,
        {
          method: 'DELETE'
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete product');
      }

      alert('Product deleted successfully!');
      await fetchFarmerProducts();

    } catch (error) {
      console.error('Delete product error:', error);
      alert(error.message);
    }
  };

  // =====================================
  // START EDITING
  // =====================================
  const handleEditProduct = (product) => {
    setEditingId(product._id);

    setEditForm({
      name: product.productName,
      category: product.category,
      quantity: product.quantity,
      price: product.price,
      description: product.description || ''
    });
  };

  // =====================================
  // HANDLE EDIT FORM CHANGES
  // =====================================
  const handleEditChange = (e) => {
    setEditForm({
      ...editForm,
      [e.target.name]: e.target.value
    });
  };

  // =====================================
  // SAVE UPDATED PRODUCT
  // =====================================
  const handleUpdateProduct = async (e) => {
    e.preventDefault();

    try {
      setSavingProduct(true);

      const product = products.find(
        (item) => item._id === editingId
      );

      const response = await fetch(
        `${PRODUCT_API}/${editingId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            farmerId: farmer.id,
            productName: editForm.name,
            category: editForm.category,
            quantity: Number(editForm.quantity),
            price: Number(editForm.price),
            description: editForm.description,
            location: product?.location || farmer.location
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update product');
      }

      alert('Product updated successfully!');
      setEditingId(null);

      await fetchFarmerProducts();

    } catch (error) {
      console.error('Update product error:', error);
      alert(error.message);
    } finally {
      setSavingProduct(false);
    }
  };

  // =====================================
  // UPDATE ORDER STATUS
  // =====================================
  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      setUpdatingOrder(orderId);

      const response = await fetch(
        `${ORDER_API}/farmer/${farmer.id}/${orderId}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            status: newStatus
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update order');
      }

      alert(`Order ${newStatus.toLowerCase()} successfully!`);

      await fetchFarmerOrders();

    } catch (error) {
      console.error('Update order error:', error);
      alert(error.message);
    } finally {
      setUpdatingOrder(null);
    }
  };

  // =====================================
  // DASHBOARD STATISTICS
  // =====================================
  const completedOrders = orders.filter(
    (order) => order.status === 'Completed'
  ).length;

  const pendingOrders = orders.filter(
    (order) => order.status === 'Pending'
  ).length;

  return (
    <div className="farmer-dashboard">

      {/* SIDEBAR */}
      <aside className="farmer-sidebar">
        <h2>🌱 AgriConnect</h2>

        <nav>
          <a href="#dashboard">Dashboard</a>
          <a href="#products">My Products</a>
          <a href="#add-product">Add Product</a>
          <a href="#orders">My Orders</a>
          <a href="#profile">My Profile</a>
        </nav>
      </aside>

      {/* MAIN CONTENT */}
      <main className="farmer-main">

        {/* HEADER */}
        <header className="dashboard-header" id="dashboard">
          <div>
            <h1>Farmer Dashboard</h1>
            <p>Welcome, {farmer?.name || 'Farmer'}!</p>
          </div>

          <button onClick={onLogout} className="logout-btn">
            🚪 Logout
          </button>
        </header>

        {/* DASHBOARD CARDS */}
        <section className="dashboard-cards">

          <div className="dashboard-card">
            <h3>Total Products</h3>
            <p>{products.length}</p>
          </div>

          <div className="dashboard-card">
            <h3>Orders Received</h3>
            <p>{orders.length}</p>
          </div>

          <div className="dashboard-card">
            <h3>Pending Orders</h3>
            <p>{pendingOrders}</p>
          </div>

          <div className="dashboard-card">
            <h3>Completed Orders</h3>
            <p>{completedOrders}</p>
          </div>

        </section>

        {/* MY PRODUCTS */}
        <section className="dashboard-section" id="products">

          <h2>My Products</h2>

          <button
            onClick={fetchFarmerProducts}
            disabled={productsLoading}
          >
            {productsLoading ? 'Refreshing...' : '🔄 Refresh Products'}
          </button>

          {productsLoading ? (
            <p>Loading your products...</p>
          ) : productsError ? (
            <p style={{ color: 'red' }}>{productsError}</p>
          ) : products.length === 0 ? (
            <p>You haven't added any products yet.</p>
          ) : (

            <div className="farmer-product-container">

              {products.map((product) => (

                <div
                  className="farmer-product-card"
                  key={product._id}
                >

                  {editingId === product._id ? (

                    <form onSubmit={handleUpdateProduct}>

                      <h3>Edit Product</h3>

                      <label>Product Name</label>
                      <input
                        type="text"
                        name="name"
                        value={editForm.name}
                        onChange={handleEditChange}
                        required
                      />

                      <label>Category</label>
                      <select
                        name="category"
                        value={editForm.category}
                        onChange={handleEditChange}
                        required
                      >
                        <option value="Vegetables">Vegetables</option>
                        <option value="Fruits">Fruits</option>
                        <option value="Grains">Grains</option>
                        <option value="Pulses">Pulses</option>
                        <option value="Other">Other</option>
                      </select>

                      <label>Quantity (kg)</label>
                      <input
                        type="number"
                        name="quantity"
                        min="0.01"
                        step="0.01"
                        value={editForm.quantity}
                        onChange={handleEditChange}
                        required
                      />

                      <label>Price per kg (₹)</label>
                      <input
                        type="number"
                        name="price"
                        min="0.01"
                        step="0.01"
                        value={editForm.price}
                        onChange={handleEditChange}
                        required
                      />

                      <label>Description</label>
                      <textarea
                        name="description"
                        value={editForm.description}
                        onChange={handleEditChange}
                      />

                      <button type="submit" disabled={savingProduct}>
                        {savingProduct ? 'Saving...' : 'Save Changes'}
                      </button>

                      <button
                        type="button"
                        className="cancel-edit-btn"
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </button>

                    </form>

                  ) : (

                    <>

                      {product.image && (
                        <img
                          src={product.image}
                          alt={product.productName}
                        />
                      )}

                      <h3>{product.productName}</h3>

                      <p>Category: {product.category}</p>
                      <p>Quantity: {product.quantity} kg</p>

                      <h4>Price: ₹{product.price} / kg</h4>

                      <p>{product.description}</p>
                      <p>Location: {product.location}</p>

                      <div className="product-actions">

                        <button
                          onClick={() => handleEditProduct(product)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-product-btn"
                          onClick={() => handleDeleteProduct(product._id)}
                        >
                          Delete
                        </button>

                      </div>

                    </>

                  )}

                </div>

              ))}

            </div>

          )}

        </section>

        {/* ADD PRODUCT */}
        <section id="add-product">
          <AddProduct onAddProduct={handleAddProduct} />
        </section>

        {/* MY ORDERS */}
        <section className="dashboard-section" id="orders">

          <h2>My Orders</h2>

          <button
            onClick={fetchFarmerOrders}
            disabled={ordersLoading}
          >
            {ordersLoading ? 'Refreshing...' : '🔄 Refresh Orders'}
          </button>

          {ordersLoading ? (
            <p>Loading your orders...</p>
          ) : ordersError ? (
            <p style={{ color: 'red' }}>{ordersError}</p>
          ) : orders.length === 0 ? (
            <p>No orders received yet.</p>
          ) : (

            <div className="farmer-product-container">

              {orders.map((order) => (

                <div
                  className="farmer-product-card"
                  key={order._id}
                >

                  <h3>Order #{order._id.slice(-6)}</h3>

                  <p>
                    <strong>Buyer:</strong>{' '}
                    {order.buyer?.name || 'Buyer information unavailable'}
                  </p>

                  <p>
                    <strong>Mobile:</strong>{' '}
                    {order.buyer?.mobile || 'Not available'}
                  </p>

                  <p>
                    <strong>Email:</strong>{' '}
                    {order.buyer?.email || 'Not available'}
                  </p>

                  <p>
                    <strong>Delivery Location:</strong>{' '}
                    {order.deliveryLocation}
                  </p>

                  <hr />

                  <h4>Ordered Products</h4>

                  {order.items.map((item, index) => (
                    <div key={item._id || index}>
                      <p>
                        <strong>Product:</strong> {item.productName}
                      </p>
                      <p>
                        <strong>Quantity:</strong> {item.quantity} kg
                      </p>
                      <p>
                        <strong>Price:</strong> ₹{item.price} / kg
                      </p>
                      <p>
                        <strong>Subtotal:</strong> ₹{item.price * item.quantity}
                      </p>
                    </div>
                  ))}

                  <hr />

                  <h3>Total Amount: ₹{order.totalAmount}</h3>

                  <p>
                    <strong>Order Date:</strong>{' '}
                    {new Date(order.orderDate).toLocaleDateString()}
                  </p>

                  <p>
                    <strong>Status:</strong> {order.status}
                  </p>

                  {order.status === 'Pending' && (
                    <button
                      disabled={updatingOrder === order._id}
                      onClick={() =>
                        handleUpdateStatus(order._id, 'Accepted')
                      }
                    >
                      {updatingOrder === order._id
                        ? 'Updating...'
                        : 'Accept Order'}
                    </button>
                  )}

                  {order.status === 'Accepted' && (
                    <button
                      disabled={updatingOrder === order._id}
                      onClick={() =>
                        handleUpdateStatus(order._id, 'Completed')
                      }
                    >
                      {updatingOrder === order._id
                        ? 'Updating...'
                        : 'Mark as Completed'}
                    </button>
                  )}

                  {order.status === 'Completed' && (
                    <p style={{ color: 'green' }}>
                      ✓ Order Completed
                    </p>
                  )}

                  {order.status === 'Cancelled' && (
                    <p style={{ color: 'red' }}>
                      Order Cancelled
                    </p>
                  )}

                </div>

              ))}

            </div>

          )}

        </section>

        {/* MY PROFILE */}
        <section className="dashboard-section" id="profile">

          <h2>My Profile</h2>

          <p><strong>Name:</strong> {farmer?.name}</p>
          <p><strong>Email:</strong> {farmer?.email}</p>
          <p><strong>Mobile:</strong> {farmer?.mobile}</p>
          <p><strong>Location:</strong> {farmer?.location}</p>

        </section>

      </main>
    </div>
  );
}

export default FarmerDashboard;
