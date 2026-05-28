import { useState } from "react";
import { Search, ShoppingCart, Star, Flame } from "lucide-react";
import { FoodItem } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface MenuProps {
  menuItems: FoodItem[];
  onAddToCart: (item: FoodItem) => void;
  isLoading: boolean;
}

export default function Menu({ menuItems, onAddToCart, isLoading }: MenuProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const categories = ["All", "Burgers", "Pizzas", "Fried Chicken", "Sides", "Beverages"];

  const filteredItems = menuItems.filter((item) => {
    const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <section id="menu" className="py-24 bg-black border-t border-zinc-900 scroll-mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs uppercase font-extrabold tracking-widest text-brand-red mb-2 block">
            OUR FRESH MENU
          </span>
          <h2 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight leading-tight">
            CRAVE-WORTHY <span className="text-brand-red">FAST FOOD DELIGHTS</span>
          </h2>
          <p className="text-gray-400 font-light text-sm mt-3 leading-relaxed">
            From cheesiest double-patty burgers to stone-baked traditional local spice pizzas, we prepare 
            each order custom to absolute precision. Double-check for special tags below!
          </p>
        </div>

        {/* Filter bar and Search bar combined in a sleek responsive card */}
        <div className="bg-[#121316] border border-zinc-900 rounded-2xl p-4 sm:p-6 mb-12 shadow-md">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            
            {/* Category tabs scroller */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-none no-scrollbar -mx-4 sm:-mx-0 px-4 sm:px-0">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4.5 py-2 rounded-full text-xs font-bold tracking-wider uppercase transition-all whitespace-nowrap cursor-pointer ${
                    selectedCategory === cat
                      ? "bg-brand-red text-white shadow-crimson-glowing"
                      : "bg-zinc-900 text-gray-400 hover:text-white hover:bg-zinc-800 border border-zinc-800"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Floating Search Panel */}
            <div className="relative w-full md:w-80">
              <input
                type="text"
                placeholder="Search juicy burgers, pizzas..."
                value={searchQuery}
                aria-label="Search Ghausia Menu"
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-zinc-950 text-white placeholder-gray-500 rounded-full pl-11 pr-4 py-2.5 text-xs text-left border border-zinc-800 focus:outline-none focus:border-brand-red transition-all shadow-inner"
              />
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            </div>

          </div>
        </div>

        {/* Dynamic Display Grid */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <span className="w-12 h-12 rounded-full border-4 border-brand-red border-t-transparent animate-spin" />
            <p className="font-display font-medium text-gray-400 text-sm">Ghausia Kitchen is loading fresh goods...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-20 bg-zinc-950/40 rounded-2xl border border-zinc-900">
            <p className="text-gray-400 font-medium text-sm">No items match your specific query or category.</p>
            <button
              onClick={() => { setSelectedCategory("All"); setSearchQuery(""); }}
              className="mt-4 bg-brand-red text-white py-2 px-5 rounded-full text-xs font-bold hover:bg-brand-red-hover transition-all"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-8"
          >
            <AnimatePresence mode="popLayout">
              {filteredItems.map((item) => (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.4 }}
                  key={item.id}
                  className="group bg-[#16171a] rounded-xl overflow-hidden border border-zinc-800/80 hover:border-brand-red/40 transition-all duration-300 flex flex-col justify-between shadow-sm hover:shadow-crimson-glowing"
                >
                  {/* Food Image Container */}
                  <div className="relative overflow-hidden h-48 bg-zinc-900">
                    <img
                      src={item.image}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    
                    {/* Badge Rating */}
                    <div className="absolute top-3 left-3 bg-black/80 backdrop-blur-md px-2.5 py-1 rounded-full flex items-center gap-1 border border-zinc-800">
                      <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                      <span className="text-white text-[10px] font-black">{item.rating || 4.5}</span>
                    </div>

                    {/* Highly active/popular marker tags */}
                    {item.tags && item.tags.length > 0 && (
                      <div className="absolute bottom-3 left-3 flex flex-wrap gap-1">
                        {item.tags.map((tag, i) => (
                          <span
                            key={i}
                            className="bg-brand-red text-white text-[8px] font-black tracking-widest uppercase px-2 py-0.5 rounded-md flex items-center gap-0.5"
                          >
                            <Flame className="w-2.5 h-2.5 fill-white" />
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Core Content Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-extrabold tracking-wider text-brand-red">
                        {item.category}
                      </span>
                      <h3 className="font-display font-extrabold text-base text-white mt-1 group-hover:text-brand-red transition-all leading-tight">
                        {item.name}
                      </h3>
                      <p className="text-gray-400 text-xs mt-2 line-clamp-3 font-light leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-6 pt-4 border-t border-zinc-900">
                      <div className="flex flex-col">
                        <span className="text-[10px] uppercase text-gray-500 leading-none font-semibold">Price</span>
                        <span className="text-white font-display font-extrabold text-lg mt-0.5">
                          Rs. {item.price}
                        </span>
                      </div>

                      <button
                        onClick={() => onAddToCart(item)}
                        className="bg-brand-red hover:bg-brand-red-hover text-white p-2.5 rounded-full flex items-center justify-center gap-1.5 transition-all text-xs font-black shadow-md hover:scale-105 active:scale-95 cursor-pointer"
                        title="Add to basket"
                      >
                        <ShoppingCart className="w-4 h-4" />
                        <span className="hidden group-hover:inline transition-all duration-300">Add to Cart</span>
                      </button>
                    </div>

                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

      </div>
    </section>
  );
}
