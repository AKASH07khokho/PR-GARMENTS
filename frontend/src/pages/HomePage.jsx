import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Star } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import { FALLBACK_PRODUCTS } from '../data/fallbackProducts';

export default function HomePage() {
  const [newArrivals, setNewArrivals] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [menProducts, setMenProducts] = useState([]);
  const [womenProducts, setWomenProducts] = useState([]);
  const [kidsProducts, setKidsProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/products?new_arrival=true&sort=newest&per_page=8'),
      api.get('/products?best_seller=true&sort=newest&per_page=4'),
      api.get('/products?category=men&per_page=4'),
      api.get('/products?category=women&per_page=4'),
      api.get('/products?category=kids&per_page=4'),
    ])
      .then(([na, bs, men, women, kids]) => {
        setNewArrivals(na.data.products || []);
        setBestSellers(bs.data.products || []);
        setMenProducts(men.data.products || []);
        setWomenProducts(women.data.products || []);
        setKidsProducts(kids.data.products || []);
      })
      .catch(() => {
        setNewArrivals(FALLBACK_PRODUCTS.slice(0, 8));
        setBestSellers(FALLBACK_PRODUCTS.slice(8, 12));
        setMenProducts(FALLBACK_PRODUCTS.filter((p) => p.category_slug === 'men').slice(0, 4));
        setWomenProducts(FALLBACK_PRODUCTS.filter((p) => p.category_slug === 'women').slice(0, 4));
        setKidsProducts(FALLBACK_PRODUCTS.filter((p) => p.category_slug === 'kids').slice(0, 4));
      })
      .finally(() => setLoading(false));
  }, []);

  const base = import.meta.env.BASE_URL;
  const collections = [
    {
      title: 'Men',
      subtitle: 'Tailored Essentials',
      to: '/men',
      img: `${base}images/tees/tee1.jpg`,
    },
    {
      title: 'Women',
      subtitle: 'Modern Elegance',
      to: '/women',
      img: `${base}images/women/saree2.jpg`,
    },
    {
      title: 'Kids',
      subtitle: 'Organic Comfort',
      to: '/kids',
      img: `${base}images/kids/kid3.jpg`,
    },
  ];

  const reviews = [
    { name: 'Rohan Malhotra', text: 'The Oversized Black T-Shirt has an incredible drape and heavyweight feel. Easily rivals international luxury labels.' },
    { name: 'Ananya Verma', text: 'Ordered the Cotton Dress and Casual Kurti. Both arrived in minimalist packaging with impeccable stitching.' },
    { name: 'Vikram Singh', text: 'Fast delivery and true-to-size fit. PR GARMENTS is now my go-to for everyday essentials.' },
  ];

  const igGallery = [
    'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=600&q=80',
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative h-[82vh] min-h-[540px] flex items-center bg-[#0E0E0E] text-[#F8F5F0] overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=80"
          alt="PR GARMENTS Atelier"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-2xl"
          >
            <p className="text-xs uppercase tracking-[0.35em] text-[#E6DEC8] mb-4">
              Autumn / Winter Atelier
            </p>
            <h1 className="font-serif text-4xl sm:text-6xl font-medium leading-[1.1] mb-6">
              Elevated Essentials for the Modern Wardrobe.
            </h1>
            <p className="text-base sm:text-lg text-neutral-200 mb-8 max-w-xl font-light">
              Discover architectural silhouettes, organic combed cotton, and timeless craftsmanship designed by PR GARMENTS.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/shop"
                className="bg-[#F8F5F0] text-[#0E0E0E] px-8 py-3.5 text-xs uppercase tracking-[0.22em] font-medium hover:bg-[#E6DEC8] transition-colors inline-flex items-center gap-2"
              >
                Shop Now <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/new-arrivals"
                className="border border-[#F8F5F0] text-[#F8F5F0] px-8 py-3.5 text-xs uppercase tracking-[0.22em] hover:bg-[#F8F5F0] hover:text-[#0E0E0E] transition-colors"
              >
                New Arrivals
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Atelier Values Strip */}
      <section className="bg-white border-y border-[#E6DEC8] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { title: '100% Organic Cotton', sub: '220–380 GSM Combed Weave' },
            { title: 'Tailored Drape', sub: 'Architectural Silhouettes' },
            { title: 'Express Dispatch', sub: 'Complimentary Above ₹999' },
            { title: '14-Day Returns', sub: 'Effortless Exchanges' },
          ].map((item) => (
            <div key={item.title} className="px-2">
              <p className="font-serif text-base text-[#0E0E0E]">{item.title}</p>
              <p className="text-[11px] uppercase tracking-[0.18em] text-neutral-500 mt-1">{item.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Shop by Silhouette */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-neutral-500">Silhouettes</p>
            <h2 className="font-serif text-2xl sm:text-3xl mt-1">Shop by Category</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'Hoodies', to: '/shop?search=Hoodie' },
              { label: 'Lowers', to: '/shop?search=Lower' },
              { label: 'Pants', to: '/shop?search=Pant' },
              { label: 'Shorts', to: '/shop?search=Shorts' },
              { label: 'T-Shirts', to: '/shop?search=T-Shirt' },
            ].map((pill) => (
              <Link
                key={pill.label}
                to={pill.to}
                className="px-5 py-2.5 bg-white border border-[#E6DEC8] text-xs uppercase tracking-[0.2em] hover:bg-[#0E0E0E] hover:text-[#F8F5F0] hover:border-[#0E0E0E] transition-colors"
              >
                {pill.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Trending Collections */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-neutral-500">Curated</p>
            <h2 className="font-serif text-3xl sm:text-4xl mt-1 text-atelier-gradient">Trending Collections</h2>
          </div>
          <Link to="/shop" className="text-xs uppercase tracking-[0.2em] underline underline-offset-4">
            View All
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {collections.map((c) => (
            <Link key={c.title} to={c.to} className="group relative aspect-[4/5] overflow-hidden bg-[#0E0E0E]">
              <img
                src={c.img}
                alt={c.title}
                className="w-full h-full object-cover opacity-85 transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 text-white">
                <p className="text-[11px] uppercase tracking-[0.25em] text-[#E6DEC8]">{c.subtitle}</p>
                <h3 className="font-serif text-2xl mt-1">{c.title} Collection</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* New Arrivals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-neutral-500">Just Landed</p>
            <h2 className="font-serif text-3xl sm:text-4xl mt-1 text-atelier-gradient">New Arrivals</h2>
          </div>
          <Link to="/new-arrivals" className="text-xs uppercase tracking-[0.2em] underline underline-offset-4">
            Explore More
          </Link>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="aspect-[3/4] bg-[#E6DEC8]/40 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivals.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* Special Offer Banner */}
      <section className="bg-[#0E0E0E] text-[#F8F5F0] my-16 py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-[#E6DEC8] mb-3">Limited Privilege</p>
          <h2 className="font-serif text-3xl sm:text-5xl mb-4">Enjoy 10% Off Your First Atelier Order</h2>
          <p className="text-neutral-300 text-sm sm:text-base mb-8">
            Apply code <span className="font-semibold text-white">PR10</span> at checkout on orders above ₹999, or <span className="font-semibold text-white">WELCOME200</span> for ₹200 off above ₹1,499.
          </p>
          <Link
            to="/shop"
            className="inline-block bg-[#F8F5F0] text-[#0E0E0E] px-8 py-3.5 text-xs uppercase tracking-[0.22em] font-medium hover:bg-[#E6DEC8] transition-colors"
          >
            Claim Offer
          </Link>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-neutral-500">Most Coveted</p>
            <h2 className="font-serif text-3xl sm:text-4xl mt-1 text-atelier-gradient">Best Sellers</h2>
          </div>
          <Link to="/best-sellers" className="text-xs uppercase tracking-[0.2em] underline underline-offset-4">
            Shop Best Sellers
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellers.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Men's Collection Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-[#E6DEC8]">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-neutral-500">Menswear</p>
            <h2 className="font-serif text-3xl sm:text-4xl mt-1">Men Collection</h2>
          </div>
          <Link to="/men" className="text-xs uppercase tracking-[0.2em] underline underline-offset-4">
            View All Men
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {menProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Women's Collection Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-[#E6DEC8]">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-neutral-500">Womenswear</p>
            <h2 className="font-serif text-3xl sm:text-4xl mt-1">Women Collection</h2>
          </div>
          <Link to="/women" className="text-xs uppercase tracking-[0.2em] underline underline-offset-4">
            View All Women
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {womenProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Kids' Collection Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-[#E6DEC8]">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-neutral-500">Kidswear</p>
            <h2 className="font-serif text-3xl sm:text-4xl mt-1">Kids Collection</h2>
          </div>
          <Link to="/kids" className="text-xs uppercase tracking-[0.2em] underline underline-offset-4">
            View All Kids
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {kidsProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="bg-[#E6DEC8]/35 py-20 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-xs uppercase tracking-[0.25em] text-neutral-500">Client Testimonials</p>
            <h2 className="font-serif text-3xl sm:text-4xl mt-1">Worn & Loved</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((r) => (
              <div key={r.name} className="bg-white p-8 border border-[#E6DEC8]">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#0E0E0E] text-[#0E0E0E]" />
                  ))}
                </div>
                <p className="text-sm text-neutral-700 leading-relaxed mb-6">"{r.text}"</p>
                <p className="text-xs uppercase tracking-widest font-semibold">{r.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Instagram Gallery */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
        <div className="text-center mb-10">
          <p className="text-xs uppercase tracking-[0.25em] text-neutral-500">@PRGARMENTS.ATELIER</p>
          <h2 className="font-serif text-3xl mt-1">As Seen On You</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {igGallery.map((url, idx) => (
            <div key={idx} className="aspect-square overflow-hidden bg-[#E6DEC8]">
              <img src={url} alt="PR GARMENTS Lookbook" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
