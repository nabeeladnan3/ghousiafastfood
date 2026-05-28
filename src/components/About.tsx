import { CheckCircle2, Award, Clock, Heart } from "lucide-react";
import { motion } from "motion/react";

export default function About() {
  const highlights = [
    {
      icon: <Award className="w-6 h-6 text-brand-red" />,
      title: "Karachi's Favorite Flavor",
      desc: "Bringing the ultimate blends of dynamic cheeses and local local spices loved by all."
    },
    {
      icon: <Clock className="w-6 h-6 text-brand-red" />,
      title: "Under-30-Min Delivery",
      desc: "We prioritize heat! Enjoy fast pizza crusts and sizzling burgers packed freshly."
    },
    {
      icon: <CheckCircle2 className="w-6 h-6 text-brand-red" />,
      title: "100% Quality Ingredients",
      desc: "Supervised Halal premium meats and farm fresh vegetables sourced every single morning."
    },
    {
      icon: <Heart className="w-6 h-6 text-brand-red" />,
      title: "Crafted With Pure Love",
      desc: "Our chefs have been crafting delightful fast food marvels since inception."
    }
  ];

  return (
    <section id="about" className="py-24 bg-zinc-950 border-t border-zinc-900 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          
          {/* Visual Showcase collage */}
          <div className="relative group">
            {/* Outline decorative border glowing behind */}
            <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-brand-red via-red-900 to-black opacity-30 blur-md group-hover:opacity-50 transition-all duration-1000" />
            
            <div className="relative bg-[#16171a] rounded-2xl overflow-hidden p-3 border border-zinc-800">
              <img
                src="https://images.unsplash.com/photo-1512152272829-e3139592d56f?auto=format&fit=crop&q=80&w=800"
                alt="New Ghousia Gourmet Food Tray"
                className="w-full h-[350px] sm:h-[450px] object-cover rounded-xl filter scale-100 hover:scale-103 transition-transform duration-700"
              />
              
              {/* Overlay Stat Card */}
              <div className="absolute bottom-10 left-10 right-10 bg-black/90 backdrop-blur-md rounded-xl p-6 border border-brand-red/30 shadow-crimson-glowing">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-brand-red flex items-center justify-center font-display font-black text-white text-lg">
                    10+
                  </div>
                  <div>
                    <h4 className="text-white font-bold font-display leading-tight">Years cooking perfection</h4>
                    <p className="text-gray-400 text-xs">Serving millions of scrumptious smiles</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Details Content Panel */}
          <div className="flex flex-col justify-center">
            <span className="text-xs uppercase font-extrabold tracking-widest text-brand-red mb-3">
              OUR FLAVOR LEGACY
            </span>
            <h2 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight leading-tight mb-6">
              NEW GHOUSIA <br />
              <span className="text-brand-red">FAST FOOD CRAZE</span>
            </h2>
            <p className="text-gray-300 text-base mb-8 leading-relaxed font-light">
              At New Ghousia Fast Food, we believe fast food shouldn't mean compromise. 
              We load our burgers with delicious premium patties, wrap our fajitas with homemade 
              marinations, and cook our pizzas under high temperature to lock inside maximum moisture and stretch!
            </p>

            {/* Quick highlight cards grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {highlights.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-[#121316] p-5 rounded-xl border border-zinc-900 hover:border-brand-red/30 transition-all duration-300"
                >
                  <div className="w-10 h-10 rounded-lg bg-brand-red/10 flex items-center justify-center mb-3">
                    {item.icon}
                  </div>
                  <h4 className="text-white font-display text-sm font-bold mb-1.5">{item.title}</h4>
                  <p className="text-gray-400 text-xs leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
