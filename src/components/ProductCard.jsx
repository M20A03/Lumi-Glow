import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useReveal } from '../hooks/useReveal';

export default function ProductCard({ product, delay = 0 }) {
  const { addToCart } = useCart();
  const { wishlist, toggleWishlist } = useWishlist();
  const navigate = useNavigate();
  const revealRef = useReveal();
  const cardRef = useRef(null);
  
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e) => {
    if (!cardRef.current || window.matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    cardRef.current.style.setProperty("--mouse-x", `${x}%`);
    cardRef.current.style.setProperty("--mouse-y", `${y}%`);
  };

  const isWishlisted = wishlist.includes(product.id);

  const formatPrice = (val) => {
    if (val == null) return '';
    return Number.isInteger(val) ? val.toLocaleString('en-IN') : Number(val).toFixed(2);
  };

  const rating = Number(product.rating);
  const reviews = Number(product.reviews);
  const hasRating = Number.isFinite(rating) && rating > 0 && rating <= 5 && Number.isFinite(reviews) && reviews > 0;
  const stars = hasRating ? '★'.repeat(Math.floor(rating)) + (rating % 1 ? '☆' : '') : '';
  const hasDiscount = Number(product.price) > 0 && Number(product.originalPrice) > Number(product.price) && Number.isFinite(Number(product.originalPrice));

  return (
    <div
      ref={(el) => {
        revealRef.current = el;
        cardRef.current = el;
      }}
      className="product-card reveal"
      style={{ 
        transitionDelay: `${delay}s`,
        '--mouse-x': '50%',
        '--mouse-y': '50%'
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => { setIsHovered(false); cardRef.current?.style.setProperty("--mouse-x", "50%"); cardRef.current?.style.setProperty("--mouse-y", "50%"); }}
      onMouseMove={handleMouseMove}
      onClick={() => navigate(`/products/${product.id}`)}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          navigate(`/products/${product.id}`);
        }
      }}
      role="link"
      tabIndex={0}
      aria-label={`View details for ${product.name}`}
    >
      <div className={`product-glow ${isHovered ? 'active' : ''}`} />
      <div className="product-img-wrap">
        {product.badge && (
          <span className={`product-label ${product.badgeType}`}>{product.badge}</span>
        )}
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          decoding="async"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><rect width="300" height="300" rx="16" fill="%23F5EBE0"/><circle cx="150" cy="140" r="50" fill="%23E0A899" fill-opacity="0.3"/><path d="M150 90C160 120 180 140 180 160C180 176.5 166.5 190 150 190C133.5 190 120 176.5 120 160C120 140 140 120 150 90Z" fill="%23CCD5AE"/><text x="150" y="235" fill="%238D7B68" font-size="12" font-family="serif" text-anchor="middle" font-weight="600">LumiGlow Botanical</text></svg>';
          }}
        />
        <button
          className={`product-wishlist ${isWishlisted ? 'wishlisted' : ''}`}
          onClick={(e) => { e.stopPropagation(); toggleWishlist(product.id); }}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <svg viewBox="0 0 24 24" fill={isWishlisted ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
        </button>
        <button
          className="product-quick-add"
          onClick={e => { e.stopPropagation(); addToCart(product); }}
        >
          + Add to Cart
        </button>
      </div>
      <div className="product-info">
        <p className="product-brand">{product.brand}</p>
        <h4 className="product-name">{product.name}</h4>
        {hasRating && <div className="product-rating" aria-label={`${rating} out of 5 stars`}>
          <span className="stars" aria-hidden="true">{stars}</span>
          <span>({reviews.toLocaleString()} reviews)</span>
        </div>}
        <div className="product-price">
          <span className="price-current">₹{formatPrice(product.price)}</span>
          {hasDiscount && (
            <>
              <span className="price-original">₹{formatPrice(product.originalPrice)}</span>
              <span className="price-badge">SAVE {Math.round((1 - product.price/product.originalPrice)*100)}%</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
