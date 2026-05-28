import { ArrowRight, Phone, MessageSquarePlus } from "lucide-react";
import { motion } from "motion/react";
import whatsappLogo from "../assets/images/whatsapp_logo_1779644301996.png";

interface HeroProps {
  onOrderNowClick: () => void;
}

export default function Hero({ onOrderNowClick }: HeroProps) {
  const WHATSAPP_NUMBER = "923432969639"; // Pakistani format for WhatsApp link
  const orderMessage = encodeURIComponent("Salam! I want to place a quick order from New Ghousia Fast Food. Please send the digital menu card.");

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20 bg-black"
    >
      {/* Background Cinematic Video/Image Overlay with heavy vignette */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1549611016-3a70d82b5040?auto=format&fit=crop&q=80&w=1600"
          alt="Premium Juicy Burger Background"
          className="w-full h-full object-cover object-center opacity-40 scale-105 filter brightness-50 contrast-125"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0c10] via-transparent to-black" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/40 to-transparent" />
      </div>

      {/* Hero content container */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 flex flex-col justify-center items-start w-full">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-2xl text-left"
        >
          {/* Tag badge with pulsing glow */}
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-widest bg-brand-red/10 text-brand-red border border-brand-red/30 mb-6 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-brand-red animate-ping" />
            VOTED #1 FAST FOOD IN TOWN
          </span>

          {/* Majestic Heading */}
          <h1 className="font-display font-black text-4xl sm:text-5xl lg:text-7xl text-white tracking-tight leading-none mb-6">
            CRISP, JUICY <br />
            <span className="text-brand-red text-shadow-glow">GHOUSIA MADNESS</span>
          </h1>

          {/* Description */}
          <p className="text-gray-300 text-lg md:text-xl font-light mb-8 leading-relaxed">
            Experience premium fast food redefined. Taste our signature Melted Lava Burgers, 
            royal Crown Crust Pizzas, and mouth-watering Crispy Chicken Broasts. Delivered piping hot 
            right to your doorstep!
          </p>

          {/* Responsive CTAs */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto">
            {/* Direct Order Button */}
            <button
              onClick={onOrderNowClick}
              className="bg-brand-red hover:bg-brand-red-hover text-white text-base font-extrabold tracking-wide px-8 py-4 rounded-full flex items-center justify-center gap-2.5 transition-all shadow-crimson-glowing hover:shadow-crimson-heavy active:scale-95 group cursor-pointer"
            >
              Order Online Now
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
            </button>

            {/* WhatsApp Quick Link */}
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${orderMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-zinc-900 hover:bg-zinc-800 text-white border border-zinc-700 hover:border-emerald-500 hover:text-emerald-400 text-base font-bold tracking-wide px-8 py-4 rounded-full flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              <MessageSquarePlus className="w-5 h-5 text-emerald-500 group-hover:scale-110 transition-transform" />
              WhatsApp Quick Order
            </a>
          </div>
        </motion.div>

        {/* Feature widgets */}
        <div className="mt-16 sm:mt-24 w-full grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl border-t border-zinc-800/60 pt-8">
          <div>
            <h4 className="text-brand-red font-display font-black text-2xl lg:text-3xl leading-tight">100%</h4>
            <p className="text-gray-400 text-xs uppercase tracking-wider mt-1">Halal Ingredients</p>
          </div>
          <div>
            <h4 className="text-brand-red font-display font-black text-2xl lg:text-3xl leading-tight">Under 30m</h4>
            <p className="text-gray-400 text-xs uppercase tracking-wider mt-1">Super Delivery Time</p>
          </div>
          <div>
            <h4 className="text-brand-red font-display font-black text-2xl lg:text-3xl leading-tight">Freshly Baked</h4>
            <p className="text-gray-400 text-xs uppercase tracking-wider mt-1">Daily Dough & Sauces</p>
          </div>
          <div>
            <h4 className="text-brand-red font-display font-black text-2xl lg:text-3xl leading-tight">03432969639</h4>
            <p className="text-gray-400 text-xs uppercase tracking-wider mt-1">Hotline Support</p>
          </div>
        </div>
      </div>

      {/* Floating Action Buttons */}
      <div className="fixed bottom-6 right-6 z-30 flex flex-col gap-3">
        {/* Floating Call Hotline */}
        <a
          href="tel:03432969639"
          className="bg-brand-red hover:bg-brand-red-hover text-white p-4 rounded-full shadow-crimson-heavy transition-all hover:scale-110 flex items-center justify-center animate-bounce group"
          title="Call Hotline"
        >
          <Phone className="w-6 h-6" />
          <span className="absolute right-14 bg-brand-red text-white text-xs font-bold px-3 py-1.5 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow border border-brand-red-hover">
            Call Now: 03432969639
          </span>
        </a>

        {/* Floating WhatsApp Support */}
        <a
          href={`https://wa.me/${WHATSAPP_NUMBER}?text=${orderMessage}`}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-emerald-600 hover:bg-[#00d75a] text-white p-2 rounded-full shadow-lg transition-all hover:scale-110 flex items-center justify-center group"
          title="WhatsApp Support"
        >
          <img
            src={whatsappLogo}
            alt="WhatsApp logo"
            className="w-10 h-10 rounded-full object-cover shadow bg-white p-0.5"
            referrerPolicy="no-referrer"
          />
          <span className="absolute right-14 bg-[#00d75a] text-white text-xs font-bold px-3 py-1.5 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow border border-emerald-500">
            WhatsApp Order
          </span>
        </a>
      </div>
    </section>
  );
}
