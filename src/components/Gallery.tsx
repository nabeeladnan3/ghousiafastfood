import { useState } from "react";
import { Eye, Image as ImageIcon, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function Gallery() {
  const [activeImage, setActiveImage] = useState<string | null>(null);

  const galleryItems = [
    {
      title: "Signature Melted Volcano burger",
      category: "Burgers",
      url: "https://images.unsplash.com/photo-1525059696034-4967a8e1dca2?auto=format&fit=crop&q=80&w=800"
    },
    {
      title: "Glow Crunchy chicken fillet",
      category: "Burgers",
      url: "https://images.unsplash.com/photo-1625813506062-0aeb1d7a094b?auto=format&fit=crop&q=80&w=800"
    },
    {
      title: "Royal Cheddar Cheese Crown Pizza",
      category: "Pizzas",
      url: "https://images.unsplash.com/photo-1590947132387-155cc02f3212?auto=format&fit=crop&q=80&w=800"
    },
    {
      title: "Dynamic local Chicken Tikka Supreme",
      category: "Pizzas",
      url: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=800"
    },
    {
      title: "Gourmet Loaded Fries in heavy spices",
      category: "Sides",
      url: "https://images.unsplash.com/photo-1576107232684-1279f390859f?auto=format&fit=crop&q=80&w=800"
    },
    {
      title: "Deep crispy fried broast thigh portion",
      category: "Fried Chicken",
      url: "https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&q=80&w=800"
    }
  ];

  return (
    <section id="gallery" className="py-24 bg-black border-t border-zinc-900 scroll-mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Gallery Title Block */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs uppercase font-extrabold tracking-widest text-brand-red mb-2 block">
            CULINARY JOURNAL
          </span>
          <h2 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight leading-tight">
            OUR <span className="text-brand-red">FOOD GALLERY</span>
          </h2>
          <p className="text-gray-400 font-light text-sm mt-3 leading-relaxed">
            Feast your eyes upon pure fast food artistry! Each image depicts the actual premium cheese pulls, 
            crispy skin, and juicy meats you receive. No hidden additives, just pure culinary mastery.
          </p>
        </div>

        {/* Masonry / Grid Display */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {galleryItems.map((item, idx) => (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.08, duration: 0.4 }}
              key={idx}
              className="relative rounded-2xl overflow-hidden h-72 group cursor-pointer border border-zinc-900"
              onClick={() => setActiveImage(item.url)}
            >
              <img
                src={item.url}
                alt={item.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 filter brightness-90 group-hover:brightness-75"
              />

              {/* Seamless overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-brand-red bg-brand-red/10 border border-brand-red/30 px-2 py-0.5 rounded-full inline-block">
                    {item.category}
                  </span>
                  <h4 className="text-white font-display font-bold text-base mt-2 leading-snug">
                    {item.title}
                  </h4>
                </div>
                
                <span className="absolute top-4 right-4 bg-brand-red text-white p-2 rounded-full transform scale-75 group-hover:scale-100 opacity-0 group-hover:opacity-100 transition-all duration-300">
                  <Eye className="w-4 h-4" />
                </span>
              </div>
            </motion.div>
          ))}
        </div>

      </div>

      {/* Light-box preview modal overlay */}
      <AnimatePresence>
        {activeImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
          >
            {/* Double safety dismissal triggers */}
            <button
              onClick={() => setActiveImage(null)}
              className="absolute top-6 right-6 bg-zinc-900 p-2 text-gray-300 hover:text-white rounded-full border border-zinc-800 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="relative max-w-4xl max-h-[85vh] rounded-xl overflow-hidden shadow-2xl border border-zinc-800 bg-[#16171a] p-2"
            >
              <img
                src={activeImage}
                alt="Selected Food Closeup"
                className="max-w-full max-h-[80vh] object-contain rounded-lg"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
