import React, { useState } from "react";
import { Mail, Phone, MapPin, Clock, Send, Check } from "lucide-react";
import { motion } from "motion/react";

interface ContactsProps {
  onSubmitContact: (msg: { name: string; email: string; phone: string; message: string }) => Promise<boolean>;
}

export default function Contacts({ onSubmitContact }: ContactsProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const result = await onSubmitContact({ name, email, phone, message });
    setIsSubmitting(false);

    if (result) {
      setSuccess(true);
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
      setTimeout(() => setSuccess(false), 5000);
    }
  };

  return (
    <section id="contact" className="py-24 bg-black border-t border-zinc-900 scroll-mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title Block */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs uppercase font-extrabold tracking-widest text-brand-red mb-2 block">
            VISIT & FEEDBACK
          </span>
          <h2 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight leading-tight">
            CONTACT <span className="text-brand-red">OUR KITCHEN</span>
          </h2>
          <p className="text-gray-400 font-light text-sm mt-3 leading-relaxed">
            Have questions about big catering orders, special discounts, ingredients or location parameters? 
            Fire away! Submit the thread below or call us directly.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-stretch">
          
          {/* Form and Contact Details */}
          <div className="flex flex-col justify-between">
            {/* Quick Informational Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10">
              {/* Phone info card */}
              <div className="bg-[#121316] border border-zinc-900/80 p-5 rounded-2xl flex items-start gap-4">
                <div className="p-3 rounded-xl bg-brand-red/10 text-brand-red">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-white text-xs uppercase tracking-wider font-extrabold">Hotline Number</h4>
                  <a href="tel:03432969639" className="text-gray-300 hover:text-brand-red text-sm font-bold block mt-1 transition-colors">
                    03432969639
                  </a>
                  <span className="text-gray-500 text-[10px] block mt-0.5">Dial-in to order direct</span>
                </div>
              </div>

              {/* Email info card */}
              <div className="bg-[#121316] border border-zinc-900/80 p-5 rounded-2xl flex items-start gap-4">
                <div className="p-3 rounded-xl bg-brand-red/10 text-brand-red">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-white text-xs uppercase tracking-wider font-extrabold">Email Queries</h4>
                  <a href="mailto:info@ghousia.com" className="text-gray-300 hover:text-brand-red text-sm font-bold block mt-1 transition-colors">
                    info@ghousia.com
                  </a>
                  <span className="text-gray-500 text-[10px] block mt-0.5">Inquiries and proposals</span>
                </div>
              </div>

              {/* Location info card */}
              <div className="bg-[#121316] border border-zinc-900/80 p-5 rounded-2xl flex items-start gap-4">
                <div className="p-3 rounded-xl bg-brand-red/10 text-brand-red">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-white text-xs uppercase tracking-wider font-extrabold">Our Location</h4>
                  <span className="text-gray-300 text-sm font-bold block mt-1">
                    Ghausia, Karachi
                  </span>
                  <a href="https://maps.app.goo.gl/2jxntYM4C1R2KrH16" target="_blank" rel="noopener noreferrer" className="text-brand-red text-[10px] font-semibold mt-0.5 hover:underline block">
                    View Google Profile
                  </a>
                </div>
              </div>

              {/* Hours info card */}
              <div className="bg-[#121316] border border-zinc-900/80 p-5 rounded-2xl flex items-start gap-4">
                <div className="p-3 rounded-xl bg-brand-red/10 text-brand-red">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-white text-xs uppercase tracking-wider font-extrabold">Service Hours</h4>
                  <span className="text-gray-300 text-sm font-bold block mt-1">
                    12:00 PM – 2:00 AM
                  </span>
                  <span className="text-emerald-500 text-[10px] font-black block mt-0.5">• Open 7 days a week</span>
                </div>
              </div>
            </div>

            {/* Core Dispatch Form */}
            <div className="bg-[#121316] border border-zinc-900 p-6 sm:p-8 rounded-2xl shadow-lg">
              <h3 className="font-display font-extrabold text-lg text-white mb-2">
                Leave a Message
              </h3>
              <p className="text-gray-400 text-xs font-light mb-6">
                Fill the form and our branch manager will process your thread.
              </p>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Your Name</label>
                    <input
                      type="text"
                      placeholder="Nabeel Adnan"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      className="w-full bg-zinc-950 text-white placeholder-gray-650 rounded-lg px-4 py-2.5 text-xs border border-zinc-800 focus:outline-none focus:border-brand-red font-medium"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Phone Number</label>
                    <input
                      type="tel"
                      placeholder="03432969639"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      className="w-full bg-zinc-950 text-white placeholder-gray-650 rounded-lg px-4 py-2.5 text-xs border border-zinc-800 focus:outline-none focus:border-brand-red font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Email Address</label>
                  <input
                    type="email"
                    placeholder="muhammadnabeeladnan@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full bg-zinc-950 text-white placeholder-gray-650 rounded-lg px-4 py-2.5 text-xs border border-zinc-800 focus:outline-none focus:border-brand-red font-medium"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Your Message</label>
                  <textarea
                    rows={4}
                    placeholder="Ask about bulk party orders, menu variations..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    className="w-full bg-zinc-950 text-white placeholder-gray-650 rounded-lg p-4 text-xs border border-zinc-800 focus:outline-none focus:border-brand-red font-medium leading-relaxed resize-none"
                  />
                </div>

                {success && (
                  <div className="p-3 bg-emerald-500/15 border border-emerald-500/30 rounded-lg text-emerald-400 text-xs flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    Message submitted! We will reach back very shortly.
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-brand-red hover:bg-brand-red-hover text-white rounded-lg py-3 text-xs font-bold transition-all disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer shadow"
                >
                  {isSubmitting ? (
                    <span className="w-4.5 h-4.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Send className="w-4 h-4" /> Dispatch Message
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Interactive Google Maps Frame */}
          <div className="relative rounded-2xl overflow-hidden min-h-[400px] border border-zinc-900 bg-zinc-950">
            {/* Direct Google Map Frame using reliable geocoded coordinates */}
            <iframe
              title="New Ghousia Fast Food Location"
              src="https://maps.google.com/maps?q=New%20Ghousia%20Fast%20Food%25Karachi&t=&z=16&ie=UTF8&iwloc=&output=embed"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen={true}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 grayscale contrast-125 opacity-80"
            />
            {/* Quick Map floating tag */}
            <div className="absolute top-4 left-4 bg-[#0b0c10]/95 backdrop-blur-md px-4 py-3 rounded-xl border border-zinc-800 flex items-center gap-3 shadow-md max-w-[280px]">
              <div className="w-8 h-8 rounded-full bg-brand-red flex items-center justify-center">
                <MapPin className="w-4 h-4 text-white" />
              </div>
              <div>
                <h5 className="text-white text-xs font-black">Karachi Branch</h5>
                <p className="text-gray-400 text-[10px] mt-0.5 leading-snug">Click maps to open directions directly.</p>
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
