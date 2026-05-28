import React, { useState } from "react";
import { Star, MessageSquareQuote, Check } from "lucide-react";
import { Review } from "../types";
import { motion } from "motion/react";

interface ReviewsProps {
  reviews: Review[];
  onSubmitReview: (review: { userName: string; rating: number; comment: string }) => Promise<boolean>;
}

export default function Reviews({ reviews, onSubmitReview }: ReviewsProps) {
  const [userName, setUserName] = useState("");
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState(5);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim() || !comment.trim()) return;

    setIsSubmitting(true);
    const success = await onSubmitReview({ userName, rating, comment });
    setIsSubmitting(false);

    if (success) {
      setSuccessMessage("JazakAllah! Your valuable feedback has been received and compiled.");
      setUserName("");
      setComment("");
      setRating(5);
      setTimeout(() => setSuccessMessage(""), 5000);
    }
  };

  return (
    <section id="reviews" className="py-24 bg-zinc-950 border-t border-zinc-900 scroll-mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Title */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs uppercase font-extrabold tracking-widest text-brand-red mb-2 block">
            PATRON VOICES
          </span>
          <h2 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight leading-tight">
            WHAT OUR <span className="text-brand-red">CUSTOMERS SAY</span>
          </h2>
          <p className="text-gray-400 font-light text-sm mt-3 leading-relaxed">
            Don't just believe our slogans—trust the real testimonials from our beloved fans! From cheese crust 
            pulls to zinger crunches, here is the honest consensus.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
          
          {/* Form to submit review on-the-spot */}
          <div className="bg-[#121316] border border-zinc-900 p-6 sm:p-8 rounded-2xl lg:col-span-1 shadow-lg relative">
            <h3 className="font-display font-extrabold text-xl text-white mb-1.5 flex items-center gap-2">
              <MessageSquareQuote className="w-5 h-5 text-brand-red" />
              Write a Review
            </h3>
            <p className="text-gray-400 text-xs font-light mb-6">
              Your feedback fuels our grills. Share your food rating with other food enthusiasts!
            </p>

            <form onSubmit={handleFormSubmit} className="flex flex-col gap-4">
              {/* User Name */}
              <div>
                <label className="text-[10px] uppercase font-bold tracking-widest text-gray-500 block mb-1.5">
                  Your Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Adnan Ahmed"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  required
                  className="w-full bg-zinc-950 text-white placeholder-gray-600 rounded-lg px-4 py-2.5 text-xs border border-zinc-800 focus:outline-none focus:border-brand-red font-medium"
                />
              </div>

              {/* Star Rating selector */}
              <div>
                <label className="text-[10px] uppercase font-bold tracking-widest text-gray-500 block mb-1.5">
                  Food Rating
                </label>
                <div className="flex items-center gap-1.5 py-1">
                  {[1, 2, 3, 4, 5].map((stars) => (
                    <button
                      type="button"
                      key={stars}
                      onClick={() => setRating(stars)}
                      className="text-yellow-500 hover:scale-110 transition-transform cursor-pointer"
                    >
                      <Star
                        className={`w-6 h-6 ${stars <= rating ? "fill-yellow-500 text-yellow-500" : "text-gray-700"}`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Comment Body */}
              <div>
                <label className="text-[10px] uppercase font-bold tracking-widest text-gray-500 block mb-1.5">
                  Detailed Feedback
                </label>
                <textarea
                  rows={4}
                  placeholder="How was the Ghausia melted lava burger or crown crust pizza?"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  required
                  className="w-full bg-zinc-950 text-white placeholder-gray-600 rounded-lg p-4 text-xs border border-zinc-800 focus:outline-none focus:border-brand-red font-medium leading-relaxed resize-none"
                />
              </div>

              {/* Success Notification Alert */}
              {successMessage && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-400 text-xs leading-relaxed flex items-center gap-2">
                  <Check className="w-4 h-4 shrink-0" />
                  {successMessage}
                </div>
              )}

              {/* Submit Trigger */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-brand-red hover:bg-brand-red-hover text-white py-3 rounded-lg text-xs font-bold transition-all disabled:opacity-50 inline-flex items-center justify-center gap-1.5 shadow"
              >
                {isSubmitting ? (
                  <span className="w-4.5 h-4.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  "Publish Review"
                )}
              </button>
            </form>
          </div>

          {/* List display scrollable area */}
          <div className="lg:col-span-2 flex flex-col gap-6 max-h-[600px] overflow-y-auto pr-2">
            {reviews.map((rev, index) => (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05, duration: 0.4 }}
                key={rev.id || index}
                className="bg-[#121316] border border-zinc-900/60 p-5 rounded-2xl"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    {/* Circle monogram */}
                    <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-brand-red font-display font-extrabold text-sm">
                      {rev.userName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="text-white text-sm font-extrabold">{rev.userName}</h4>
                      <div className="flex items-center gap-0.5 mt-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3 h-3 ${i < rev.rating ? "text-yellow-500 fill-yellow-500" : "text-gray-800"}`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <span className="text-[10px] text-gray-500 font-mono">
                    {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString() : "Just Now"}
                  </span>
                </div>

                <p className="text-gray-300 text-xs mt-4 leading-relaxed font-light italic">
                  "{rev.comment}"
                </p>
              </motion.div>
            ))}
          </div>

        </div>

      </div>
    </section>
  );
}
