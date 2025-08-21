import React from 'react';
import { Search, Package, AlertCircle } from 'lucide-react';
import ProductCard from './ProductCard';
import { Product } from '../types';

interface SearchResultsProps {
  products: Product[];
  loading: boolean;
  error: string | null;
  searchTerm: string;
  totalResults?: number;
  onProductClick?: (product: Product) => void;
}

const SearchResults: React.FC<SearchResultsProps> = ({
  products,
  loading,
  error,
  searchTerm,
  totalResults,
  onProductClick,
}) => {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mb-4"></div>
        <p className="text-gray-600">Searching for products...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Search Error</h3>
        <p className="text-gray-600 text-center max-w-md">{error}</p>
      </div>
    );
  }

  if (!searchTerm) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <Search className="h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Start Searching</h3>
        <p className="text-gray-600 text-center max-w-md">
          Enter a search term to find products
        </p>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <Package className="h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No Results Found</h3>
        <p className="text-gray-600 text-center max-w-md mb-4">
          We couldn't find any products matching "{searchTerm}"
        </p>
        <div className="text-sm text-gray-500">
          <p>Try:</p>
          <ul className="list-disc list-inside mt-2 space-y-1">
            <li>Checking your spelling</li>
            <li>Using more general keywords</li>
            <li>Using fewer keywords</li>
            <li>Using different keywords</li>
          </ul>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search Results Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">
            Search Results
          </h2>
          <p className="text-gray-600">
            {totalResults !== undefined ? (
              <>
                {totalResults} result{totalResults !== 1 ? 's' : ''} for "{searchTerm}"
              </>
            ) : (
              <>
                {products.length} result{products.length !== 1 ? 's' : ''} for "{searchTerm}"
              </>
            )}
          </p>
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onClick={() => onProductClick?.(product)}
          />
        ))}
      </div>

      {/* Load More Button (if needed) */}
      {totalResults && products.length < totalResults && (
        <div className="flex justify-center pt-6">
          <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            Load More Results
          </button>
        </div>
      )}
    </div>
  );
};

export default SearchResults;
