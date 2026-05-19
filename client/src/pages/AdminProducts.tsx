import React, { useEffect, useState } from 'react';
import api from '../utils/api';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  stock: number;
}

const AdminProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);

  const fetchProducts = async () => {
    const res = await api.get('/products');
    setProducts(res.data);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    try {
      if (editingProduct.id) {
        await api.put(`/products/${editingProduct.id}`, editingProduct);
      } else {
        await api.post('/products', editingProduct);
      }
      setEditingProduct(null);
      fetchProducts();
    } catch (err) {
      console.error(err);
      alert('Failed to save product');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure?')) return;
    try {
      await api.delete(`/products/${id}`);
      fetchProducts();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="admin-products">
      <h2>Manage Products</h2>
      <button onClick={() => setEditingProduct({ name: '', price: 0, stock: 0, description: '', imageUrl: '' })}>
        Add New Product
      </button>

      {editingProduct && (
        <form onSubmit={handleSave} className="product-form">
          <h3>{editingProduct.id ? 'Edit' : 'Add'} Product</h3>
          <input 
            type="text" 
            placeholder="Name" 
            value={editingProduct.name} 
            onChange={e => setEditingProduct({...editingProduct, name: e.target.value})} 
            required 
          />
          <input 
            type="number" 
            placeholder="Price" 
            value={editingProduct.price} 
            onChange={e => setEditingProduct({...editingProduct, price: parseFloat(e.target.value)})} 
            required 
          />
          <input 
            type="number" 
            placeholder="Stock" 
            value={editingProduct.stock} 
            onChange={e => setEditingProduct({...editingProduct, stock: parseInt(e.target.value)})} 
            required 
          />
          <textarea 
            placeholder="Description" 
            value={editingProduct.description} 
            onChange={e => setEditingProduct({...editingProduct, description: e.target.value})} 
          />
          <input 
            type="text" 
            placeholder="Image URL" 
            value={editingProduct.imageUrl} 
            onChange={e => setEditingProduct({...editingProduct, imageUrl: e.target.value})} 
          />
          <button type="submit">Save</button>
          <button type="button" onClick={() => setEditingProduct(null)}>Cancel</button>
        </form>
      )}

      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map(p => (
            <tr key={p.id}>
              <td>{p.name}</td>
              <td>${p.price.toFixed(2)}</td>
              <td>{p.stock}</td>
              <td>
                <button onClick={() => setEditingProduct(p)}>Edit</button>
                <button onClick={() => handleDelete(p.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AdminProducts;
