import React, { useState } from "react";
import { X, ShoppingBag, Plus, Minus, Trash2, CheckCircle2, MessageCircle } from "lucide-react";
import { CartItem, Order, FoodItem } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface CartCheckoutProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (itemId: string, qty: number, isDeal?: boolean) => void;
  onRemoveItem: (itemId: string, isDeal?: boolean) => void;
  onSubmitOrder: (orderDetails: {
    customerName: string;
    phone: string;
    address: string;
    deliveryType: "delivery" | "pickup";
    paymentMethod: "cod" | "online";
  }) => Promise<Order | null>;
  user: any;
}

export default function CartCheckout({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onSubmitOrder,
  user
}: CartCheckoutProps) {
  const [deliveryType, setDeliveryType] = useState<"delivery" | "pickup">("delivery");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "online">("cod");
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [address, setAddress] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  // Sync user data if logged in
  useState(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone);
    }
  });

  const subtotal = cartItems.reduce((sum, item) => {
    return sum + (item.foodItem.price * item.quantity);
  }, 0);

  const deliveryCharges = deliveryType === "delivery" ? 120 : 0;
  const total = subtotal + deliveryCharges;

  const handleCheckoutProcess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    setIsSubmitting(true);
    const order = await onSubmitOrder({
      customerName: name,
      phone,
      address: deliveryType === "pickup" ? "Self Pickup - Ghausia Restaurant Counter" : address,
      deliveryType,
      paymentMethod
    });
    setIsSubmitting(false);

    if (order) {
      setConfirmedOrder(order);
    }
  };

  const getWhatsAppMessage = (order: Order) => {
    let msg = `*Salam! New Ghousia Fast Food Order Confirmation*\n\n`;
    msg += `*Order ID:* ${order.id}\n`;
    msg += `*Name:* ${order.customerName}\n`;
    msg += `*Phone:* ${order.phone}\n`;
    msg += `*Type:* ${order.deliveryType.toUpperCase()}\n`;
    if (order.deliveryType === "delivery") {
      msg += `*Address:* ${order.address}\n`;
    }
    msg += `\n*Selected Items:*\n`;
    order.items.forEach((item, idx) => {
      msg += `${idx + 1}. ${item.name} x ${item.quantity} (Rs. ${item.price})\n`;
    });
    msg += `\n*Subtotal:* Rs. ${order.subtotal}`;
    if (order.deliveryCharges > 0) {
      msg += `\n*Delivery Charges:* Rs. ${order.deliveryCharges}`;
    }
    msg += `\n*Grand Total:* *Rs. ${order.total}*\n\n`;
    msg += `Please confirm my order and send estimated delivery duration. JazakAllah!`;
    return encodeURIComponent(msg);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Shadow Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-50 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            className="fixed right-0 top-0 bottom-0 w-full md:w-[480px] bg-zinc-950 border-l border-zinc-900 z-50 flex flex-col justify-between shadow-crimson-heavy"
          >
            {/* Header section of Drawer */}
            <div className="p-6 border-b border-zinc-900 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-brand-red animate-pulse" />
                <h3 className="font-display font-black text-lg text-white uppercase tracking-tight">Your Food Basket</h3>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 text-gray-400 hover:text-white rounded-md bg-zinc-900 border border-zinc-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Core Drawer Content */}
            <div className="flex-1 overflow-y-auto p-6 scroll-smooth">
              {confirmedOrder ? (
                /* Success screen after order registration */
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center py-8 text-center"
                >
                  <CheckCircle2 className="w-16 h-16 text-emerald-500 mb-4 animate-bounce" />
                  <h4 className="font-display font-black text-xl text-white">ORDER REGISTERED SUCCESSFULLY!</h4>
                  <p className="text-gray-400 text-xs mt-2.5 leading-relaxed font-light">
                    JazakAllah! Your order <strong className="text-brand-red font-mono">{confirmedOrder.id}</strong> has been 
                    successfully lodged into our kitchen pipeline files.
                  </p>

                  {/* Summary Recipe Card */}
                  <div className="bg-[#121316] border border-zinc-900 rounded-xl p-5 w-full mt-6 text-left">
                    <span className="text-[10px] uppercase text-gray-500 font-extrabold block mb-3 border-b border-zinc-900 pb-2">
                      Receipt Summary
                    </span>
                    <div className="flex flex-col gap-2">
                      {confirmedOrder.items.map((it, i) => (
                        <div key={i} className="flex justify-between text-xs font-medium">
                          <span className="text-gray-300 font-light">
                            {it.name} <strong className="text-[#ea1d2c]">x {it.quantity}</strong>
                          </span>
                          <span className="text-white">Rs. {it.price * it.quantity}</span>
                        </div>
                      ))}
                      <div className="border-t border-zinc-900 mt-4 pt-3 flex flex-col gap-1 text-xs">
                        <div className="flex justify-between text-gray-400">
                          <span>Subtotal:</span>
                          <span>Rs. {confirmedOrder.subtotal}</span>
                        </div>
                        {confirmedOrder.deliveryCharges > 0 && (
                          <div className="flex justify-between text-gray-400">
                            <span>Delivery Charges:</span>
                            <span>Rs. {confirmedOrder.deliveryCharges}</span>
                          </div>
                        )}
                        <div className="flex justify-between font-black text-sm text-brand-red border-t border-zinc-900 pt-2 mt-1">
                          <span>Grand Total:</span>
                          <span>Rs. {confirmedOrder.total}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* WhatsApp Speed Order Anchor link */}
                  <a
                    href={`https://wa.me/923432969639?text=${getWhatsAppMessage(confirmedOrder)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-emerald-600 hover:bg-emerald-505 text-white rounded-lg py-3.5 mt-8 font-black text-xs flex items-center justify-center gap-2 shadow-lg transition-transform hover:scale-102"
                  >
                    <MessageCircle className="w-5 h-5 fill-white text-emerald-600" />
                    Confirm WhatsApp Status
                  </a>

                  <button
                    onClick={() => {
                      setConfirmedOrder(null);
                      onClose();
                    }}
                    className="w-full bg-zinc-900 hover:bg-zinc-805 text-gray-300 rounded-lg py-2.5 mt-3 font-semibold text-xs border border-zinc-800"
                  >
                    Close & Keep Browsing
                  </button>
                </motion.div>
              ) : cartItems.length === 0 ? (
                /* Empty Cart panel */
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <ShoppingBag className="w-12 h-12 text-zinc-750 mb-4" />
                  <p className="text-gray-400 text-sm font-bold">Your food basket is currently empty.</p>
                  <p className="text-gray-500 text-xs mt-1 max-w-xs font-light leading-relaxed">
                    Check out our menu section to load juicy cheese burgers, crown crust pizzas, and special deals!
                  </p>
                  <button
                    onClick={onClose}
                    className="mt-6 bg-brand-red text-white py-2 px-6 rounded-full text-xs font-black tracking-wide cursor-pointer"
                  >
                    Open Menu View
                  </button>
                </div>
              ) : (
                /* Heavy Cart List & Checkout Form */
                <div className="flex flex-col gap-6">
                  {/* Item Rows */}
                  <div className="flex flex-col gap-4">
                    <span className="text-[10px] uppercase font-extrabold tracking-widest text-gray-500 block mb-1">
                      Items Selected
                    </span>
                    {cartItems.map((item) => {
                      const isDeal = item.foodItem.id.startsWith("d_");
                      return (
                        <div
                          key={item.foodItem.id}
                          className="bg-[#121316] border border-zinc-900 rounded-xl p-4 flex gap-4 justify-between items-center"
                        >
                          <img
                            src={item.foodItem.image}
                            alt={item.foodItem.name}
                            referrerPolicy="no-referrer"
                            className="w-12 h-12 rounded-lg object-cover bg-zinc-800"
                          />
                          <div className="flex-1 min-w-0">
                            <h5 className="text-white text-xs font-bold truncate">{item.foodItem.name}</h5>
                            <span className="text-brand-red font-display font-bold text-xs mt-1 block">
                              Rs. {item.foodItem.price}
                            </span>
                          </div>

                          {/* Controls */}
                          <div className="flex items-center gap-3">
                            <div className="flex items-center bg-zinc-950 border border-zinc-800 rounded-lg overflow-hidden">
                              <button
                                onClick={() => onUpdateQuantity(item.foodItem.id, item.quantity - 1, isDeal)}
                                className="p-1 px-2.5 text-gray-400 hover:text-white hover:bg-zinc-900 transition-all text-xs"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-white text-xs font-bold px-2.5 font-mono">{item.quantity}</span>
                              <button
                                onClick={() => onUpdateQuantity(item.foodItem.id, item.quantity + 1, isDeal)}
                                className="p-1 px-2.5 text-gray-400 hover:text-white hover:bg-zinc-900 transition-all text-xs"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            <button
                              onClick={() => onRemoveItem(item.foodItem.id, isDeal)}
                              className="p-1.5 text-gray-500 hover:text-brand-red rounded bg-zinc-950 border border-zinc-900"
                              title="Delete Item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Form fields for checkout */}
                  <div className="border-t border-zinc-900 pt-6">
                    <span className="text-[10px] uppercase font-extrabold tracking-widest text-gray-500 block mb-4">
                      Shipping & Delivery Details
                    </span>

                    <form onSubmit={handleCheckoutProcess} className="flex flex-col gap-4">
                      {/* Delivery/Pickup Select */}
                      <div className="grid grid-cols-2 gap-2 bg-zinc-950 border border-zinc-800 p-1 rounded-lg">
                        <button
                          type="button"
                          onClick={() => setDeliveryType("delivery")}
                          className={`py-2 rounded-md text-xs font-bold transition-all ${
                            deliveryType === "delivery"
                              ? "bg-brand-red text-white"
                              : "text-gray-400 hover:text-white"
                          }`}
                        >
                          Home Delivery
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeliveryType("pickup")}
                          className={`py-2 rounded-md text-xs font-bold transition-all ${
                            deliveryType === "pickup"
                              ? "bg-brand-red text-white"
                              : "text-gray-400 hover:text-white"
                          }`}
                        >
                          Pick Up Direct
                        </button>
                      </div>

                      {/* Name input */}
                      <div>
                        <label className="text-[10px] uppercase text-gray-500 font-bold block mb-1">Customer Name</label>
                        <input
                          type="text"
                          required
                          placeholder="Nabeel Adnan"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="w-full bg-zinc-950 text-white placeholder-gray-600 rounded-lg px-4 py-2.5 text-xs border border-zinc-800 focus:outline-none focus:border-brand-red font-medium"
                        />
                      </div>

                      {/* Phone input */}
                      <div>
                        <label className="text-[10px] uppercase text-gray-500 font-bold block mb-1">Phone Number</label>
                        <input
                          type="tel"
                          required
                          placeholder="e.g. 03432969639"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full bg-zinc-950 text-white placeholder-gray-600 rounded-lg px-4 py-2.5 text-xs border border-zinc-800 focus:outline-none focus:border-brand-red font-medium"
                        />
                      </div>

                      {/* Address input */}
                      {deliveryType === "delivery" && (
                        <div>
                          <label className="text-[10px] uppercase text-gray-500 font-bold block mb-1">Detailed Home Address</label>
                          <textarea
                            required
                            rows={3}
                            placeholder="Street address, house number, area landmarks in Karachi..."
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            className="w-full bg-zinc-950 text-white placeholder-gray-600 rounded-lg p-4 text-xs border border-zinc-800 focus:outline-none focus:border-brand-red font-medium resize-none leading-relaxed"
                          />
                        </div>
                      )}

                      {/* Submit Trigger Hook */}
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full mt-4 bg-brand-red hover:bg-brand-red-hover text-white rounded-lg py-3.5 font-extrabold text-xs uppercase tracking-wider transition-all disabled:opacity-50 shadow-crimson-glowing flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {isSubmitting ? (
                          <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          "Place Order (Cash On Delivery)"
                        )}
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>

            {/* Float Static Prices Summary - only if not empty and not completed */}
            {!confirmedOrder && cartItems.length > 0 && (
              <div className="p-6 bg-[#121316] border-t border-zinc-900 flex flex-col gap-3">
                <div className="flex justify-between text-xs text-gray-400">
                  <span>Subtotal:</span>
                  <span className="text-white font-mono">Rs. {subtotal}</span>
                </div>
                {deliveryType === "delivery" && (
                  <div className="flex justify-between text-xs text-gray-400">
                    <span>Delivery Charges:</span>
                    <span className="text-white font-mono">Rs. {deliveryCharges}</span>
                  </div>
                )}
                <div className="flex justify-between items-center text-sm font-black text-brand-red border-t border-zinc-900 pt-3">
                  <span>GRAND TOTAL:</span>
                  <span className="text-white font-display text-xl">Rs. {total}</span>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
