import { Flame, Sparkles, Tag, ShoppingCart } from "lucide-react";
import { Deal, FoodItem } from "../types";
import { motion } from "motion/react";

interface DealsProps {
  deals: Deal[];
  onAddDealToCart: (deal: Deal) => void;
  isLoading: boolean;
}

export default function Deals({ deals, onAddDealToCart, isLoading }: DealsProps) {
  return (
    <section id="deals" className="py-24 bg-zinc-950 border-t border-zinc-900 scroll-mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Block Banner */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs uppercase font-extrabold tracking-widest text-brand-red bg-brand-red/15 py-1 px-4.5 rounded-full border border-brand-red/30 inline-flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-brand-red" />
            LIMITED TIME DISCOUNTS
          </span>
          <h2 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight mt-4">
            GHOUSIA <span className="text-brand-red">MEGA SAVER deALS</span>
          </h2>
          <p className="text-gray-400 text-sm mt-3 font-light leading-relaxed">
            Feast royal with your friends and family! Save maximum coins with our specially curated burger, 
            fries, pizza, and drink combo boxes. Hot, delicious, and extremely valuable!
          </p>
        </div>

        {/* Load Display states */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <span className="w-10 h-10 rounded-full border-4 border-brand-red border-t-transparent animate-spin" />
            <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">Loading epic deals...</p>
          </div>
        ) : deals.length === 0 ? (
          <div className="text-center py-12 bg-black border border-zinc-900 rounded-xl">
            <p className="text-gray-400 text-sm font-medium">New combos are baking. Come back soon!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {deals.map((deal, idx) => {
              const saving = deal.price - deal.discountPrice;
              const discountPercent = Math.round((saving / deal.price) * 100);

              return (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.15, duration: 0.5 }}
                  key={deal.id}
                  className="bg-[#121316] border border-zinc-900 rounded-2xl overflow-hidden hover:border-brand-red/40 transition-all duration-300 flex flex-col justify-between group shadow-lg hover:shadow-crimson-glowing relative"
                >
                  
                  {/* Saving Banner Tag */}
                  <div className="absolute top-4 right-4 bg-brand-red text-white text-xs font-black tracking-wider uppercase px-3 py-1.5 rounded-full z-10 flex items-center gap-1 shadow-md animate-pulse">
                    <Tag className="w-3 h-3 rotate-90" />
                    Save {discountPercent}%
                  </div>

                  <div>
                    {/* Cover Food Image */}
                    <div className="relative h-56 overflow-hidden bg-zinc-900">
                      <img
                        src={deal.image}
                        alt={deal.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#121316] to-transparent" />
                    </div>

                    {/* Deal Metadata Details */}
                    <div className="p-6">
                      <h3 className="font-display font-black text-xl text-white group-hover:text-brand-red transition-all leading-tight">
                        {deal.title}
                      </h3>
                      <p className="text-gray-400 text-xs mt-2.5 font-light leading-relaxed">
                        {deal.description}
                      </p>

                      {/* Hard Highlights */}
                      <div className="mt-5 flex flex-col gap-2">
                        <span className="text-[10px] uppercase text-gray-500 font-extrabold tracking-widest leading-none">
                          Whats Included:
                        </span>
                        <div className="flex flex-wrap gap-1.5 mt-1">
                          <span className="bg-zinc-950 text-gray-400 text-[10px] font-bold px-2.5 py-1 rounded-md border border-zinc-900">
                            Pre-Packaged Combo Box
                          </span>
                          <span className="bg-zinc-950 text-emerald-500 text-[10px] font-bold px-2.5 py-1 rounded-md border border-zinc-900 flex items-center gap-0.5">
                            <Flame className="w-2.5 h-2.5 fill-emerald-500" /> Hot & Fast
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Prices and Call Action Footer */}
                  <div className="p-6 border-t border-zinc-900 bg-zinc-950/20 flex items-center justify-between">
                    <div>
                      <span className="text-gray-500 text-[10px] line-through block font-medium">
                        Original Rs.{deal.price}
                      </span>
                      <span className="text-brand-red font-display font-black text-2xl tracking-tight leading-none block mt-1">
                        Rs. {deal.discountPrice}
                      </span>
                    </div>

                    <button
                      onClick={() => onAddDealToCart(deal)}
                      className="bg-brand-red hover:bg-brand-red-hover text-white py-3 px-5 rounded-full flex items-center gap-2 text-xs font-black tracking-normal transition-all shadow hover:scale-104 active:scale-95 cursor-pointer"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      Add Deal
                    </button>
                  </div>

                </motion.div>
              );
            })}
          </div>
        )}

      </div>
    </section>
  );
}
