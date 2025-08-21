import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import SearchInput from '@/components/SearchInput';
import SearchResults from '@/components/SearchResults';
import { productAPI } from '@/services/api';
import { Product } from '@/types';

const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const searchTerm = searchParams.get('q') || '';
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '12');

  // Fetch search results
  const {
    data: searchData,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['search', searchTerm, page, limit],
    queryFn: () => {
      if (!searchTerm.trim()) {
        return { products: [], pagination: { totalCount: 0 } };
      }
      return productAPI.getProducts({
        search: searchTerm,
        page,
        limit,
      });
    },
    enabled: !!searchTerm.trim(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const handleSearch = (value: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (value.trim()) {
      newParams.set('q', value.trim());
    } else {
      newParams.delete('q');
    }
    newParams.set('page', '1');
    setSearchParams(newParams);
  };

  const handleProductClick = (product: Product) => {
    navigate(`/products/${product.slug || product.id}`);
  };

  const handleLoadMore = () => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('page', (page + 1).toString());
    setSearchParams(newParams);
  };

  // Update page title
  useEffect(() => {
    if (searchTerm) {
      document.title = `Search: ${searchTerm} - E-Commerce`;
    } else {
      document.title = 'Search Products - E-Commerce';
    }
  }, [searchTerm]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Search Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            {searchTerm ? `Search Results` : 'Search Products'}
          </h1>
          <SearchInput
            value={searchTerm}
            onChange={handleSearch}
            onSearch={handleSearch}
            placeholder="Search for products, brands, or categories..."
            className="max-w-2xl"
            loading={isLoading}
          />
        </div>

        {/* Search Results */}
        <SearchResults
          products={searchData?.products || []}
          loading={isLoading}
          error={error ? (error as any)?.message || 'An error occurred while searching' : null}
          searchTerm={searchTerm}
          totalResults={searchData?.pagination?.totalCount}
          onProductClick={handleProductClick}
        />

        {/* Load More Button */}
        {searchData?.pagination?.hasNext && (
          <div className="flex justify-center mt-8">
            <button
              onClick={handleLoadMore}
              disabled={isLoading}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? 'Loading...' : 'Load More Results'}
            </button>
          </div>
        )}

        {/* Search Suggestions */}
        {!searchTerm && !isLoading && (
          <div className="mt-12">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Popular Searches</h2>
            <div className="flex flex-wrap gap-2">
              {['electronics', 'clothing', 'books', 'home & garden', 'sports', 'beauty'].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => handleSearch(suggestion)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchPage;
