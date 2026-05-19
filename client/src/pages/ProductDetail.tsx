import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api, { getSessionId } from '../utils/api';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  stock: number;
}

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/products/${id}`)
      .then(res => setProduct(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [id]);

  const addToCart = async () => {
    if (!product) return;
    setAdding(true);
    try {
      await api.post(`/cart/${getSessionId()}/items`, {
        productId: product.id,
        quantity: 1,
      });
      alert('Added to cart!');
      navigate('/cart');
    } catch (err) {
      console.error(err);
      alert('Failed to add to cart');
    } finally {
      setAdding(false);
    }
  };

  if (loading) return <div>Loading product...</div>;
  if (!product) return <div>Product not found</div>;

  return (
    <div className="product-detail">
      <div className="detail-image">
        <img src={product.imageUrl} alt={product.name} />
      </div>
      <div className="detail-info">
        <h1>{product.name}</h1>
        <p className="description">{product.description}</p>
        <p className="price-tag">${product.price.toFixed(2)}</p>
        <p className="stock">In Stock: {product.stock}</p>
        <button 
          onClick={addToCart} 
          disabled={adding || product.stock === 0}
          className="add-to-cart-btn"
        >
          {adding ? 'Adding...' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
};

export default ProductDetail;
