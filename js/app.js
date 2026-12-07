/* =========================================================
   Nova Shop — front-end logic
   Product catalog, filters, cart (localStorage), toasts.
   ========================================================= */
"use strict";

/* ---------------- Product catalog ---------------- */
const PRODUCTS = [
  { id: 1, name: "Aurora Noise-Cancelling Headphones", category: "electronics", price: 199, oldPrice: 249, rating: 4.8, reviews: 320, img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80" },
  { id: 2, name: "Pulse Wireless Earbuds", category: "electronics", price: 79, oldPrice: null, rating: 4.6, reviews: 185, img: "https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?auto=format&fit=crop&w=600&q=80" },
  { id: 3, name: "Orbit Smart Watch Pro", category: "electronics", price: 249, oldPrice: 299, rating: 4.7, reviews: 512, img: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=600&q=80" },
  { id: 4, name: "Volt Mechanical Keyboard", category: "electronics", price: 119, oldPrice: null, rating: 4.9, reviews: 96, img: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80" },
  { id: 5, name: "Classic Canvas Sneakers", category: "fashion", price: 68, oldPrice: 85, rating: 4.7, reviews: 240, img: "https://images.unsplash.com/photo-1523205771623-e0faa4d2813d?auto=format&fit=crop&w=600&q=80" },
  { id: 6, name: "Everyday Leather Tote", category: "fashion", price: 129, oldPrice: null, rating: 4.5, reviews: 132, img: "https://images.unsplash.com/photo-1590874103328-eac38a7817a2?auto=format&fit=crop&w=600&q=80" },
  { id: 7, name: "Heritage Aviator Sunglasses", category: "fashion", price: 95, oldPrice: 120, rating: 4.6, reviews: 88, img: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=600&q=80" },
  { id: 8, name: "Cozy Knit Sweater", category: "fashion", price: 74, oldPrice: null, rating: 4.4, reviews: 154, img: "https://images.unsplash.com/photo-1596746819941-5f2602d1ea0a?auto=format&fit=crop&w=600&q=80" },
  { id: 9, name: "Lumen Ceramic Table Lamp", category: "home", price: 89, oldPrice: 110, rating: 4.7, reviews: 203, img: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80" },
  { id: 10, name: "Sage Aromatherapy Candles", category: "home", price: 42, oldPrice: null, rating: 4.8, reviews: 310, img: "https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?auto=format&fit=crop&w=600&q=80" },
  { id: 11, name: "Plush Throw Blanket", category: "home", price: 59, oldPrice: 75, rating: 4.9, reviews: 176, img: "https://images.unsplash.com/photo-1616627451596-a38e0581cb78?auto=format&fit=crop&w=600&q=80" },
  { id: 12, name: "Vitality Haircare Set", category: "beauty", price: 64, oldPrice: null, rating: 4.5, reviews: 224, img: "https://images.unsplash.com/photo-1522335789203-a31907856f1d?auto=format&fit=crop&w=600&q=80" },
];

const CATEGORIES = {
  electronics: "Electronics",
  fashion: "Fashion",
  home: "Home",
  beauty: "Beauty",
};