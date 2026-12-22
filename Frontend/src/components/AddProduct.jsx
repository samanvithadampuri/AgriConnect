
import { useState } from 'react';

function AddProduct({ onAddProduct }) {
  const [product, setProduct] = useState({
    name: '',
    category: '',
    quantity: '',
    price: '',
    description: ''
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setProduct({
      ...product,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const farmer = JSON.parse(
        sessionStorage.getItem('farmer')
      );

      if (!farmer?.id) {
        alert('Please log in again as a farmer.');
        return;
      }

      const response = await fetch(
        'http://localhost:5000/api/products',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            farmerId: farmer.id,
            productName: product.name,
            category: product.category,
            quantity: Number(product.quantity),
            price: Number(product.price),
            description: product.description,
            location: farmer.location
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to add product');
      }

      onAddProduct();

      alert('Product added successfully!');

      setProduct({
        name: '',
        category: '',
        quantity: '',
        price: '',
        description: ''
      });

    } catch (error) {
      console.error('Add Product Error:', error);
      alert(error.message || 'Unable to connect to server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-section">
      <h2>Add New Product</h2>

      <form onSubmit={handleSubmit} className="add-product-form">
        <label>Product Name</label>
        <input
          type="text"
          name="name"
          value={product.name}
          onChange={handleChange}
          placeholder="Enter product name"
          required
        />

        <label>Category</label>
        <select
          name="category"
          value={product.category}
          onChange={handleChange}
          required
        >
          <option value="">Select Category</option>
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
          value={product.quantity}
          onChange={handleChange}
          min="0.01"
          step="0.01"
          required
        />

        <label>Price per kg (₹)</label>
        <input
          type="number"
          name="price"
          value={product.price}
          onChange={handleChange}
          min="0.01"
          step="0.01"
          required
        />

        <label>Description</label>
        <textarea
          name="description"
          value={product.description}
          onChange={handleChange}
          placeholder="Describe your product"
          rows="4"
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Adding Product...' : 'Add Product'}
        </button>
      </form>
    </div>
  );
}

export default AddProduct;
