import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star, Eye, Share2 } from 'lucide-react';
import { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  onAddToCart?: (productId: string) => void;
  onAddToWishlist?: (productId: string) => void;
  isInWishlist?: boolean;
  viewMode?: 'grid' | 'list';
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  onAddToWishlist,
  isInWishlist = false,
  viewMode = 'grid'
}) => {
  const [isImageLoading, setIsImageLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onAddToCart?.(product.id);
  };

  const handleAddToWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onAddToWishlist?.(product.id);
  };

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (navigator.share) {
      navigator.share({
        title: product.name,
        url: window.location.origin + `/products/${product.id}`
      });
    }
  };

  const renderStars = (rating: number = 4.5) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${
          i < Math.floor(rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'
        }`}
      />
    ));
  };

  const discountPercentage = product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;

  const imageUrl = Array.isArray(product.images) && product.images.length > 0
    ? (typeof product.images[currentImageIndex] === 'string' 
        ? product.images[currentImageIndex] 
        : product.images[currentImageIndex]?.url)
    : '/api/placeholder/300/300';

  if (viewMode === 'list') {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden transition-all duration-200 hover:shadow-lg hover:-translate-y-1 group relative overflow-hidden">
        <div className="flex gap-6 p-6">
          {/* Image Section */}
          <div className="relative flex-shrink-0 w-32 h-32 sm:w-48 sm:h-48">
                         <Link to={`/products/${product.id}`}>
               <div className="aspect-square overflow-hidden bg-gray-100">
                <img
                  src={imageUrl}
                  alt={product.name}
                  className="w-full h-full object-cover rounded-lg"
                  onLoad={() => setIsImageLoading(false)}
                />
                {isImageLoading && (
                  <div className="absolute inset-0 bg-gray-200 animate-pulse rounded-lg" />
                )}
                                 <div className="absolute inset-0 bg-black bg-opacity-0 transition-all duration-300 rounded-lg" />
              </div>
            </Link>
            
            {/* Quick Actions */}
            <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <div className="flex flex-col gap-2">
                <button
                  onClick={handleAddToWishlist}
                  className="p-2 bg-white rounded-full shadow-md hover:shadow-lg transition-all duration-200 hover:scale-110"
                  title="Add to Wishlist"
                >
                  <Heart
                    size={16}
                    className={isInWishlist ? 'fill-red-500 text-red-500' : 'text-gray-600 hover:text-red-500'}
                  />
                </button>
                <Link
                  to={`/products/${product.id}`}
                  className="p-2 bg-white rounded-full shadow-md hover:shadow-lg transition-all duration-200 hover:scale-110"
                  title="View Details"
                >
                  <Eye size={16} className="text-gray-600 hover:text-indigo-600" />
                </Link>
                <button
                  onClick={handleShare}
                  className="p-2 bg-white rounded-full shadow-md hover:shadow-lg transition-all duration-200 hover:scale-110"
                  title="Share"
                >
                  <Share2 size={16} className="text-gray-600 hover:text-blue-600" />
                </button>
              </div>
            </div>

            {/* Discount Badge */}
            {discountPercentage && (
              <div className="absolute top-3 left-3 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                -{discountPercentage}%
              </div>
            )}
          </div>

          {/* Content Section */}
          <div className="flex-1 min-w-0">
            <div className="h-full flex flex-col">
              {/* Header */}
              <div className="flex-1">
                <Link to={`/products/${product.id}`}>
                  <h3 className="text-xl font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors line-clamp-2 mb-2">
                    {product.name}
                  </h3>
                </Link>
                
                                 {/* Rating */}
                 <div className="flex items-center gap-2 mb-3">
                   <div className="flex items-center space-x-1">
                     {renderStars(4.5)}
                   </div>
                   <span className="text-sm text-gray-500">(127 reviews)</span>
                 </div>

                <p className="text-gray-600 line-clamp-3 mb-4">
                  {product.description}
                </p>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="price-current text-2xl">
                    ${product.price.toFixed(2)}
                  </span>
                  {product.originalPrice && product.originalPrice > product.price && (
                    <span className="price-original text-lg">
                      ${product.originalPrice.toFixed(2)}
                    </span>
                  )}
                </div>
                
                <button
                  onClick={handleAddToCart}
                  className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold text-lg hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-500/25 transition-all duration-300"
                >
                  <ShoppingCart size={20} />
                  <span className="ml-2">Add to Cart</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

     return (
     <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden transition-all duration-200 hover:shadow-lg hover:-translate-y-1 group relative overflow-hidden">
       {/* Image Section */}
       <Link to={`/products/${product.id}`}>
         <div className="aspect-square overflow-hidden bg-gray-100 relative">
          <img
            src={imageUrl}
            alt={product.name}
            className="w-full h-full object-cover"
            onLoad={() => setIsImageLoading(false)}
          />
          {isImageLoading && (
            <div className="absolute inset-0 bg-gray-200 animate-pulse" />
          )}
                     <div className="absolute inset-0 bg-black bg-opacity-0 transition-all duration-300" />
          
          {/* Image Indicators */}
          {Array.isArray(product.images) && product.images.length > 1 && (
            <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 flex gap-1">
              {product.images.slice(0, 3).map((_, index) => (
                <button
                  key={index}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    index === currentImageIndex ? 'bg-white' : 'bg-white/50'
                  }`}
                  onClick={(e) => {
                    e.preventDefault();
                    setCurrentImageIndex(index);
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </Link>
      
      {/* Quick Actions */}
      <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <div className="flex flex-col gap-2">
          <button
            onClick={handleAddToWishlist}
            className="p-2 bg-white rounded-full shadow-md hover:shadow-lg transition-all duration-200 hover:scale-110"
            title="Add to Wishlist"
          >
            <Heart
              size={16}
              className={isInWishlist ? 'fill-red-500 text-red-500' : 'text-gray-600 hover:text-red-500'}
            />
          </button>
          <Link
            to={`/products/${product.id}`}
            className="p-2 bg-white rounded-full shadow-md hover:shadow-lg transition-all duration-200 hover:scale-110"
            title="View Details"
          >
            <Eye size={16} className="text-gray-600 hover:text-indigo-600" />
          </Link>
          <button
            onClick={handleShare}
            className="p-2 bg-white rounded-full shadow-md hover:shadow-lg transition-all duration-200 hover:scale-110"
            title="Share"
          >
            <Share2 size={16} className="text-gray-600 hover:text-blue-600" />
          </button>
        </div>
      </div>

      {/* Discount Badge */}
      {discountPercentage && (
        <div className="absolute top-3 left-3 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold">
          -{discountPercentage}%
        </div>
      )}

      {/* Stock Status */}
      <div className="absolute bottom-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <span className="bg-green-500 text-white px-2 py-1 rounded-full text-xs font-medium">
          In Stock
        </span>
      </div>
      
      {/* Content Section */}
             <div className="px-6 py-4">
        {/* Header */}
        <div className="mb-3">
          <Link to={`/products/${product.id}`}>
            <h3 className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors line-clamp-2 mb-2">
              {product.name}
            </h3>
          </Link>
          
                     {/* Rating */}
           <div className="flex items-center gap-2 mb-2">
             <div className="flex items-center space-x-1">
               {renderStars(4.5)}
             </div>
             <span className="text-xs text-gray-500">(127)</span>
           </div>
        </div>
        
        <p className="text-sm text-gray-600 mb-4 line-clamp-2">
          {product.description}
        </p>
        
        {/* Footer */}
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="price-current">
                ${product.price.toFixed(2)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="price-original text-sm">
                  ${product.originalPrice.toFixed(2)}
                </span>
              )}
            </div>
            {discountPercentage && (
              <span className="text-xs text-green-600 font-medium">
                Save ${(product.originalPrice! - product.price).toFixed(2)}
              </span>
            )}
          </div>
          
          <button
            onClick={handleAddToCart}
                            className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-500/25 transition-all duration-300"
          >
            <ShoppingCart size={16} />
            <span className="hidden sm:inline ml-1">Add</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
