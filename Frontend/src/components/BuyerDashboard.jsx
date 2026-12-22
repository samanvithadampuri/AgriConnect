
import { useState, useEffect } from 'react'

function BuyerDashboard({ onLogout }) {
  const [activeSection, setActiveSection] = useState('dashboard')
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // GET BUYER DETAILS
  const storedBuyer = JSON.parse(
    sessionStorage.getItem('buyer') || '{}'
  )

  // SUPPORT BOTH id AND _id
  const buyer = {
    ...storedBuyer,
    _id: storedBuyer._id || storedBuyer.id
  }

  // CART
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(
        sessionStorage.getItem('buyerCart') || '[]'
      )
    } catch {
      return []
    }
  })

  // ORDER STATES
  const [deliveryLocation, setDeliveryLocation] = useState(
    buyer.location || ''
  )
  const [placingOrder, setPlacingOrder] = useState(false)
  const [orders, setOrders] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [orderError, setOrderError] = useState('')

  // SAVE CART
  useEffect(() => {
    sessionStorage.setItem(
      'buyerCart',
      JSON.stringify(cart)
    )
  }, [cart])

  // FETCH PRODUCTS
  const fetchProducts = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await fetch(
        'http://localhost:5000/api/products'
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error('Unable to fetch products')
      }

      const formattedProducts = (data.products || []).map(
        product => ({
          ...product,
          productName:
            product.productName ||
            product.name ||
            product.title ||
            'Product name unavailable'
        })
      )

      setProducts(formattedProducts)

      setCart(previousCart =>
        previousCart.map(item => {
          const latest = formattedProducts.find(
            product => product._id === item._id
          )

          if (!latest) return item

          return {
            ...item,
            ...latest,
            cartQuantity: item.cartQuantity || 1
          }
        })
      )

    } catch (err) {
      console.error('Product fetching error:', err)
      setError('Unable to load products. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProducts()
  }, [])

  // FETCH BUYER ORDERS
  const fetchOrders = async () => {
    const buyerId = buyer._id || buyer.id

    if (!buyerId) {
      setOrderError(
        'Buyer information not found. Please log in again.'
      )
      return
    }

    try {
      setOrdersLoading(true)
      setOrderError('')

      const response = await fetch(
        `http://localhost:5000/api/orders/buyer/${buyerId}`
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Unable to fetch orders'
        )
      }

      setOrders(data.orders || [])

    } catch (err) {
      console.error('Orders fetching error:', err)
      setOrderError(err.message || 'Unable to load orders.')
    } finally {
      setOrdersLoading(false)
    }
  }

  // ADD PRODUCT TO CART
  const addToCart = (product) => {
    if (Number(product.quantity) < 1) {
      alert('This product is currently out of stock.')
      return
    }

    setCart(previousCart => {
      const existing = previousCart.find(
        item => item._id === product._id
      )

      if (existing) {
        if (
          existing.cartQuantity >= Number(product.quantity)
        ) {
          alert('Available quantity limit reached!')
          return previousCart
        }

        return previousCart.map(item =>
          item._id === product._id
            ? {
                ...item,
                ...product,
                cartQuantity: item.cartQuantity + 1
              }
            : item
        )
      }

      return [
        ...previousCart,
        {
          ...product,
          cartQuantity: 1
        }
      ]
    })

    alert('Product added to cart!')
  }

  // UPDATE CART QUANTITY
  const updateQuantity = (id, change) => {
    setCart(previousCart =>
      previousCart.map(item => {
        if (item._id !== id) return item

        const newQuantity = item.cartQuantity + change

        if (newQuantity > Number(item.quantity)) {
          alert('Available quantity limit reached!')
          return item
        }

        return {
          ...item,
          cartQuantity: newQuantity
        }
      }).filter(item => item.cartQuantity > 0)
    )
  }

  // REMOVE PRODUCT
  const removeFromCart = (id) => {
    setCart(previousCart =>
      previousCart.filter(item => item._id !== id)
    )
  }

  // TOTAL PRICE
  const totalPrice = cart.reduce(
    (total, item) =>
      total + Number(item.price) * item.cartQuantity,
    0
  )

  // TOTAL ITEMS
  const totalItems = cart.reduce(
    (total, item) => total + item.cartQuantity,
    0
  )

  // PLACE ORDER
  const handlePlaceOrder = async () => {
    if (cart.length === 0) {
      alert('Your cart is empty!')
      return
    }

    const buyerId = buyer._id || buyer.id

    if (!buyerId) {
      alert('Buyer information not found. Please log in again.')
      return
    }

    if (!deliveryLocation.trim()) {
      alert('Please enter your delivery location.')
      return
    }

    try {
      setPlacingOrder(true)
      setOrderError('')

      const response = await fetch(
        'http://localhost:5000/api/orders/place',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            buyerId,
            items: cart.map(item => ({
              productId: item._id,
              quantity: item.cartQuantity
            })),
            deliveryLocation: deliveryLocation.trim()
          })
        }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Unable to place order'
        )
      }

      alert('Order placed successfully!')

      setCart([])

      await fetchProducts()
      await fetchOrders()

      setActiveSection('orders')

    } catch (err) {
      console.error('Place order error:', err)
      alert(err.message || 'Unable to place order.')
    } finally {
      setPlacingOrder(false)
    }
  }

  // LOGOUT
  const handleLogout = () => {
    sessionStorage.removeItem('buyer')
    sessionStorage.removeItem('buyerCart')
    onLogout()
  }

  return (
    <div className="buyer-dashboard">

      {/* SIDEBAR */}
      <aside className="buyer-sidebar">

        <h2>🌱 AgriConnect</h2>
        <p>Buyer Panel</p>

        <button
          onClick={() => setActiveSection('dashboard')}
        >
          🏠 Dashboard
        </button>

        <button
          onClick={() => {
            setActiveSection('products')
            fetchProducts()
          }}
        >
          🛒 Browse Products
        </button>

        <button
          onClick={() => setActiveSection('cart')}
        >
          🧺 My Cart ({totalItems})
        </button>

        <button
          onClick={() => {
            setActiveSection('orders')
            fetchOrders()
          }}
        >
          📦 My Orders
        </button>

        <button
          onClick={() => setActiveSection('profile')}
        >
          👤 My Profile
        </button>

        <button onClick={handleLogout}>
          🚪 Logout
        </button>

      </aside>

      {/* MAIN CONTENT */}
      <main className="buyer-main">

        <h1>Welcome, {buyer.name || 'Buyer'}!</h1>

        <p>
          Welcome to your AgriConnect Buyer Dashboard.
        </p>

        {/* DASHBOARD */}
        {activeSection === 'dashboard' && (
          <div className="buyer-content">

            <h2>Dashboard Overview</h2>

            <div className="buyer-cards">

              <div className="buyer-card">
                <h3>🛒</h3>
                <h2>Browse Products</h2>
                <p>Explore fresh farm products.</p>
                <p>Total Products: {products.length}</p>
              </div>

              <div className="buyer-card">
                <h3>🧺</h3>
                <h2>My Cart</h2>
                <p>Items in cart: {totalItems}</p>
                <p>Total: ₹{totalPrice}</p>
              </div>

              <div className="buyer-card">
                <h3>📦</h3>
                <h2>My Orders</h2>
                <p>Track your purchases.</p>
                <p>Total Orders: {orders.length}</p>
              </div>

            </div>
          </div>
        )}

        {/* BROWSE PRODUCTS */}
        {activeSection === 'products' && (
          <div className="buyer-content">

            <h2>Browse Products</h2>

            {loading && <p>Loading products...</p>}

            {error && <p>{error}</p>}

            {!loading && !error && products.length === 0 && (
              <p>No products available currently.</p>
            )}

            <div className="buyer-cards">

              {products.map(product => (
                <div className="buyer-card" key={product._id}>

                  {product.image && (
                    <img
                      src={product.image}
                      alt={product.productName}
                      style={{
                        width: '100%',
                        height: '160px',
                        objectFit: 'cover',
                        borderRadius: '8px'
                      }}
                    />
                  )}

                  <h2 style={{
                    color: '#285b35',
                    fontSize: '24px',
                    fontWeight: 'bold',
                    display: 'block',
                    visibility: 'visible',
                    margin: '12px 0'
                  }}>
                    {product.productName}
                  </h2>

                  <p>
                    <strong>Category:</strong> {product.category}
                  </p>

                  <p>
                    <strong>Price:</strong> ₹{product.price}
                  </p>

                  <p>
                    <strong>Available Quantity:</strong>{' '}
                    {product.quantity}
                  </p>

                  <p>
                    <strong>Location:</strong> {product.location}
                  </p>

                  <p>{product.description}</p>

                  <button
                    onClick={() => addToCart(product)}
                    disabled={Number(product.quantity) < 1}
                  >
                    🛒 Add to Cart
                  </button>

                </div>
              ))}

            </div>
          </div>
        )}

        {/* SHOPPING CART */}
        {activeSection === 'cart' && (
          <div className="buyer-content">

            <h2>🧺 My Shopping Cart</h2>

            {cart.length === 0 ? (
              <p>Your shopping cart is empty.</p>
            ) : (
              <>

                <div className="buyer-cards">

                  {cart.map(item => (
                    <div className="buyer-card" key={item._id}>

                      <h2 style={{
                        color: '#285b35',
                        fontSize: '24px',
                        fontWeight: 'bold',
                        display: 'block',
                        visibility: 'visible'
                      }}>
                        {item.productName ||
                          item.name ||
                          item.title ||
                          'Product name unavailable'}
                      </h2>

                      <p>
                        <strong>Price per unit:</strong> ₹{item.price}
                      </p>

                      <p>
                        <strong>Available stock:</strong>{' '}
                        {item.quantity}
                      </p>

                      <p>
                        <strong>Subtotal:</strong> ₹
                        {Number(item.price) * item.cartQuantity}
                      </p>

                      <div style={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        gap: '12px',
                        margin: '15px'
                      }}>

                        <button
                          onClick={() => updateQuantity(item._id, -1)}
                        >
                          −
                        </button>

                        <strong>{item.cartQuantity}</strong>

                        <button
                          onClick={() => updateQuantity(item._id, 1)}
                        >
                          +
                        </button>

                      </div>

                      <button
                        onClick={() => removeFromCart(item._id)}
                        style={{ backgroundColor: '#c0392b' }}
                      >
                        Remove
                      </button>

                    </div>
                  ))}

                </div>

                {/* CART SUMMARY */}
                <div className="buyer-card">

                  <h2>Cart Summary</h2>

                  <p>Total Items: {totalItems}</p>

                  <h2>Total Price: ₹{totalPrice}</h2>

                  <div style={{ margin: '15px 0' }}>

                    <label>
                      <strong>Delivery Location:</strong>
                    </label>

                    <input
                      type="text"
                      value={deliveryLocation}
                      onChange={(e) =>
                        setDeliveryLocation(e.target.value)
                      }
                      placeholder="Enter delivery location"
                      style={{
                        display: 'block',
                        width: '100%',
                        padding: '10px',
                        marginTop: '8px',
                        boxSizing: 'border-box'
                      }}
                    />

                  </div>

                  <button
                    onClick={handlePlaceOrder}
                    disabled={placingOrder}
                  >
                    {placingOrder
                      ? 'Placing Order...'
                      : 'Place Order'}
                  </button>

                </div>

              </>
            )}

          </div>
        )}

        {/* MY ORDERS */}
        {activeSection === 'orders' && (
          <div className="buyer-content">

            <h2>📦 My Orders</h2>

            {ordersLoading && (
              <p>Loading your orders...</p>
            )}

            {orderError && (
              <p style={{ color: 'red' }}>
                {orderError}
              </p>
            )}

            {!ordersLoading &&
              !orderError &&
              orders.length === 0 && (
                <p>You have not placed any orders yet.</p>
              )}

            <div className="buyer-cards">

              {orders.map(order => (
                <div className="buyer-card" key={order._id}>

                  <h3>Order Details</h3>

                  <p>
                    <strong>Order ID:</strong> {order._id}
                  </p>

                  <p>
                    <strong>Order Date:</strong>{' '}
                    {new Date(order.orderDate).toLocaleDateString()}
                  </p>

                  <p>
                    <strong>Status:</strong> {order.status}
                  </p>

                  <p>
                    <strong>Delivery Location:</strong>{' '}
                    {order.deliveryLocation}
                  </p>

                  <h4>Ordered Products</h4>

                  {order.items.map((item, index) => (
                    <div key={item._id || index}>

                      <p>
                        <strong>Product:</strong>{' '}
                        {item.productName ||
                          item.productId?.productName ||
                          'Product'}
                      </p>

                      <p>
                        <strong>Quantity:</strong> {item.quantity}
                      </p>

                      <p>
                        <strong>Price:</strong> ₹{item.price}
                      </p>

                    </div>
                  ))}

                  <h3>
                    Total Amount: ₹{order.totalAmount}
                  </h3>

                </div>
              ))}

            </div>

          </div>
        )}

        {/* PROFILE */}
        {activeSection === 'profile' && (
          <div className="buyer-content">

            <h2>My Profile</h2>

            <p>
              <strong>Name:</strong> {buyer.name}
            </p>

            <p>
              <strong>Mobile:</strong> {buyer.mobile}
            </p>

            <p>
              <strong>Email:</strong> {buyer.email}
            </p>

            <p>
              <strong>Location:</strong> {buyer.location}
            </p>

          </div>
        )}

      </main>
    </div>
  )
}

export default BuyerDashboard
