import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import { FALLBACK_PRODUCTS } from '../data/fallbackProducts';

export default function ShopPage({ presetCategory = 'all', title = 'All Collections', newArrivalOnly = false, bestSellerOnly = false }) {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [category, setCategory] = useState(presetCategory);
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');
  const [sort, setSort] = useState('newest');
  const search = searchParams.get('search') || '';

  useEffect(() => {
    setCategory(presetCategory);
  }, [presetCategory]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category && category !== 'all') params.set('category', category);
    if (size) params.set('size', size);
    if (color) params.set('color', color);
    if (sort) params.set('sort', sort);
    if (search) params.set('search', search);
    if (newArrivalOnly) params.set('new_arrival', 'true');
    if (bestSellerOnly) params.set('best_seller', 'true');

    api.get(`/products?${params.toString()}`)
      .then(({ data }) => {
        setProducts(data.products || []);
        setError('');
      })
      .catch(() => {
        let list = [...FALLBACK_PRODUCTS];
        if (category && category !== 'all') list = list.filter((p) => p.category_slug === category.toLowerCase());
        if (search) list = list.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));
        setProducts(list);
        setError('');
      })
      .finally(() => setLoading(false));
  }, [category, size, color, sort, search, newArrivalOnly, bestSellerOnly]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="border-b border-[#E6DEC8] pb-8 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-neutral-500">PR GARMENTS</p>
          <h1 className="font-serif text-3xl sm:text-4xl mt-1">
            {search ? `Search: "${search}"` : title}
          </h1>
        </div>
        <p className="text-xs uppercase tracking-widest text-neutral-500">
          {products.length} {products.length === 1 ? 'Piece' : 'Pieces'}
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-10">
        {presetCategory === 'all' && (
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="bg-white border border-[#E6DEC8] px-4 py-2 text-xs uppercase tracking-wider focus:outline-none"
          >
            <option value="all">All Categories</option>
            <option value="men">Men</option>
            <option value="women">Women</option>
            <option value="kids">Kids</option>
          </select>
        )}

        <select
          value={size}
          onChange={(e) => setSize(e.target.value)}
          className="bg-white border border-[#E6DEC8] px-4 py-2 text-xs uppercase tracking-wider focus:outline-none"
        >
          <option value="">All Sizes</option>
          {['S', 'M', 'L', 'XL', 'XXL'].map((s) => (
            <option key={s} value={s}>Size {s}</option>
          ))}
        </select>

        <select
          value={color}
          onChange={(e) => setColor(e.target.value)}
          className="bg-white border border-[#E6DEC8] px-4 py-2 text-xs uppercase tracking-wider focus:outline-none"
        >
          <option value="">All Colors</option>
          {['Black', 'Cream', 'Beige', 'White', 'Indigo'].map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="bg-white border border-[#E6DEC8] px-4 py-2 text-xs uppercase tracking-wider focus:outline-none ml-auto"
        >
          <option value="newest">Sort: Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="aspect-[3/4] bg-[#E6DEC8]/40 animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 bg-white border border-[#E6DEC8]">
          <p className="font-serif text-2xl mb-2">No pieces found</p>
          <p className="text-sm text-neutral-500">Try adjusting your filters or search query.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
