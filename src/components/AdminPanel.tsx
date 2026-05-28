import React, { useState, useEffect } from "react";
import {
  TrendingUp,
  ShoppingBag,
  MessageCircle,
  Plus,
  Edit2,
  Trash2,
  Check,
  X,
  Users,
  Utensils,
  RefreshCw,
  Clock,
  MapPin,
  Sparkles,
  DollarSign
} from "lucide-react";
import { FoodItem, Deal, Order, ContactMessage, User } from "../types";
import { motion } from "motion/react";

interface AdminPanelProps {
  onBackToMain: () => void;
  token: string;
}

export default function AdminPanel({ onBackToMain, token }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<"analytics" | "menu" | "deals" | "orders" | "contacts" | "customers">("analytics");
  const [stats, setStats] = useState<any>(null);
  const [menuItems, setMenuItems] = useState<FoodItem[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [contacts, setContacts] = useState<ContactMessage[]>([]);
  const [customers, setCustomers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Form State for Food Item
  const [isFoodModalOpen, setIsFoodModalOpen] = useState(false);
  const [editingFood, setEditingFood] = useState<FoodItem | null>(null);
  const [foodName, setFoodName] = useState("");
  const [foodDesc, setFoodDesc] = useState("");
  const [foodPrice, setFoodPrice] = useState("");
  const [foodCategory, setFoodCategory] = useState<FoodItem["category"]>("Burgers");
  const [foodImage, setFoodImage] = useState("");
  const [foodTags, setFoodTags] = useState("");

  // Form State for Deal
  const [isDealModalOpen, setIsDealModalOpen] = useState(false);
  const [editingDeal, setEditingDeal] = useState<Deal | null>(null);
  const [dealTitle, setDealTitle] = useState("");
  const [dealDesc, setDealDesc] = useState("");
  const [dealPrice, setDealPrice] = useState("");
  const [dealDiscPrice, setDealDiscPrice] = useState("");
  const [dealImage, setDealImage] = useState("");

  // Beautiful custom compliant confirmation dialog modal state
  const [confirmDeleteState, setConfirmDeleteState] = useState<{
    isOpen: boolean;
    id: string;
    type: "food" | "deal" | "message" | null;
    title: string;
    message: string;
  }>({
    isOpen: false,
    id: "",
    type: null,
    title: "",
    message: ""
  });

  const executeConfirmedDelete = async () => {
    const { id, type } = confirmDeleteState;
    if (!id || !type) return;

    if (type === "food") {
      await handleDeleteFood(id, true);
    } else if (type === "deal") {
      await handleDeleteDeal(id, true);
    } else if (type === "message") {
      await handleDeleteMessage(id, true);
    }

    setConfirmDeleteState({
      isOpen: false,
      id: "",
      type: null,
      title: "",
      message: ""
    });
  };

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/dashboard/stats", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (e) { console.error("Stats fetching error", e); }
  };

  const fetchMenu = async () => {
    try {
      const res = await fetch("/api/menu");
      if (res.ok) setMenuItems(await res.json());
    } catch (e) { console.error(e); }
  };

  const fetchDeals = async () => {
    try {
      const res = await fetch("/api/deals");
      if (res.ok) setDeals(await res.json());
    } catch (e) { console.error(e); }
  };

  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/orders", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setOrders(await res.json());
    } catch (e) { console.error(e); }
  };

  const fetchContacts = async () => {
    try {
      const res = await fetch("/api/contacts", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setContacts(await res.json());
    } catch (e) { console.error(e); }
  };

  const loadAllAdminData = async () => {
    setIsLoading(true);
    await Promise.all([
      fetchStats(),
      fetchMenu(),
      fetchDeals(),
      fetchOrders(),
      fetchContacts()
    ]);
    setIsLoading(false);
  };

  useEffect(() => {
    if (token) loadAllAdminData();
  }, [token]);

  // Handle Image base64 loading
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          // Send base64 back as mock upload endpoint
          setFoodImage(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDealImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setDealImage(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // CRUD for food items
  const handleSaveFood = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!foodName || !foodDesc || !foodPrice || !foodImage) return;

    const payload = {
      name: foodName,
      description: foodDesc,
      price: Number(foodPrice),
      category: foodCategory,
      image: foodImage,
      tags: foodTags.split(",").map((t) => t.trim()).filter(Boolean)
    };

    try {
      const url = editingFood ? `/api/menu/${editingFood.id}` : "/api/menu";
      const method = editingFood ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setIsFoodModalOpen(false);
        setEditingFood(null);
        setFoodName("");
        setFoodDesc("");
        setFoodPrice("");
        setFoodImage("");
        setFoodTags("");
        fetchMenu();
        fetchStats();
      }
    } catch (err) { console.error(err); }
  };

  const handleDeleteFood = async (id: string, bypassConfirm = false) => {
    if (!bypassConfirm) {
      const item = menuItems.find(m => m.id === id);
      setConfirmDeleteState({
        isOpen: true,
        id,
        type: "food",
        title: "Delete Food Item?",
        message: `Are you sure you want to permanently delete "${item?.name || 'this item'}" from the menu catalog?`
      });
      return;
    }
    try {
      const res = await fetch(`/api/menu/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        fetchMenu();
        fetchStats();
      }
    } catch (e) { console.error(e); }
  };

  const handleOpenEditFood = (item: FoodItem) => {
    setEditingFood(item);
    setFoodName(item.name);
    setFoodDesc(item.description);
    setFoodPrice(item.price.toString());
    setFoodCategory(item.category);
    setFoodImage(item.image);
    setFoodTags(item.tags ? item.tags.join(", ") : "");
    setIsFoodModalOpen(true);
  };

  // CRUD for deals
  const handleSaveDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dealTitle || !dealDesc || !dealPrice || !dealDiscPrice || !dealImage) return;

    const payload = {
      title: dealTitle,
      description: dealDesc,
      price: Number(dealPrice),
      discountPrice: Number(dealDiscPrice),
      image: dealImage,
      items: []
    };

    try {
      const url = editingDeal ? `/api/deals/${editingDeal.id}` : "/api/deals";
      const method = editingDeal ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setIsDealModalOpen(false);
        setEditingDeal(null);
        setDealTitle("");
        setDealDesc("");
        setDealPrice("");
        setDealDiscPrice("");
        setDealImage("");
        fetchDeals();
        fetchStats();
      }
    } catch (err) { console.error(err); }
  };

  const handleDeleteDeal = async (id: string, bypassConfirm = false) => {
    if (!bypassConfirm) {
      const pkg = deals.find(d => d.id === id);
      setConfirmDeleteState({
        isOpen: true,
        id,
        type: "deal",
        title: "Remove Discount Package?",
        message: `Are you sure you want to delete "${pkg?.title || 'this package'}" permanently?`
      });
      return;
    }
    try {
      const res = await fetch(`/api/deals/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        fetchDeals();
        fetchStats();
      }
    } catch (e) { console.error(e); }
  };

  const handleOpenEditDeal = (deal: Deal) => {
    setEditingDeal(deal);
    setDealTitle(deal.title);
    setDealDesc(deal.description);
    setDealPrice(deal.price.toString());
    setDealDiscPrice(deal.discountPrice.toString());
    setDealImage(deal.image);
    setIsDealModalOpen(true);
  };

  // Update order status
  const handleUpdateOrderStatus = async (orderId: string, status: Order["status"]) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        fetchOrders();
        fetchStats();
      }
    } catch (e) { console.error(e); }
  };

  // Delete message / mark read
  const handleMarkMessageRead = async (id: string) => {
    try {
      const res = await fetch(`/api/contacts/${id}/read`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        fetchContacts();
        fetchStats();
      }
    } catch (e) { console.error(e); }
  };

  const handleDeleteMessage = async (id: string, bypassConfirm = false) => {
    if (!bypassConfirm) {
      const msg = contacts.find(c => c.id === id);
      setConfirmDeleteState({
        isOpen: true,
        id,
        type: "message",
        title: "Remove Feedback Message?",
        message: `Are you sure you want to delete this message thread from "${msg?.name || 'the customer'}" permanently?`
      });
      return;
    }
    try {
      const res = await fetch(`/api/contacts/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        fetchContacts();
        fetchStats();
      }
    } catch (e) { console.error(e); }
  };

  return (
    <section className="min-h-screen bg-[#0b0c10] pt-24 pb-16 text-white max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Admin Panel Header Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-zinc-800 gap-4 mb-8">
        <div>
          <span className="text-[10px] uppercase font-bold text-brand-red tracking-widest block leading-none">
            GHOUSIA FLAVORS SERVER CONTROLS
          </span>
          <h2 className="font-display font-black text-2xl sm:text-3xl text-white mt-2 tracking-tight leading-none uppercase">
            Admin Dashboard
          </h2>
        </div>

        <div className="flex gap-2">
          {/* Refresh Action */}
          <button
            onClick={loadAllAdminData}
            title="Refresh All Lists"
            className="p-2.5 bg-zinc-900 border border-zinc-800 rounded-lg hover:bg-zinc-800 hover:text-brand-red transition-all flex items-center justify-center cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-brand-red" : ""}`} />
          </button>

          <button
            onClick={onBackToMain}
            className="bg-brand-red hover:bg-brand-red-hover text-white text-xs font-bold px-4 py-2.5 rounded-lg transition-all"
          >
            Return to Frontend View
          </button>
        </div>
      </div>

      {/* Analytics widgets grid (only shown if Stats data is loaded) */}
      {stats && activeTab === "analytics" && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Total Revenue */}
          <div className="bg-[#121316] border border-zinc-900 p-5 rounded-2xl">
            <div className="flex justify-between items-start">
              <span className="text-gray-500 text-[10px] uppercase tracking-wider font-extrabold block">Revenues</span>
              <DollarSign className="w-4 h-4 text-emerald-500" />
            </div>
            <h4 className="font-display font-black text-3xl text-white mt-1.5 leading-none">Rs.{stats.totalRevenue}</h4>
            <span className="text-gray-500 text-[10px] block mt-1">• From delivered counters</span>
          </div>

          {/* Active Orders */}
          <div className="bg-[#121316] border border-zinc-900 p-5 rounded-2xl">
            <div className="flex justify-between items-start">
              <span className="text-gray-500 text-[10px] uppercase tracking-wider font-extrabold block">Active Orders</span>
              <ShoppingBag className="w-4 h-4 text-brand-red" />
            </div>
            <h4 className="font-display font-black text-3xl text-white mt-1.5 leading-none">{stats.activeOrders}</h4>
            <span className="text-gray-500 text-[10px] block mt-1">• Pending & Preparing</span>
          </div>

          {/* Total Menu Items */}
          <div className="bg-[#121316] border border-zinc-900 p-5 rounded-2xl">
            <div className="flex justify-between items-start">
              <span className="text-gray-500 text-[10px] uppercase tracking-wider font-extrabold block">Menu Items</span>
              <Utensils className="w-4 h-4 text-yellow-500" />
            </div>
            <h4 className="font-display font-black text-3xl text-white mt-1.5 leading-none">{stats.totalMenuItems}</h4>
            <span className="text-gray-500 text-[10px] block mt-1">• Total varieties available</span>
          </div>

          {/* Unread Feedbacks */}
          <div className="bg-[#121316] border border-zinc-900 p-5 rounded-2xl">
            <div className="flex justify-between items-start">
              <span className="text-gray-500 text-[10px] uppercase tracking-wider font-extrabold block">Unread Mails</span>
              <MessageCircle className="w-4 h-4 text-indigo-400" />
            </div>
            <h4 className="font-display font-black text-3xl text-white mt-1.5 leading-none">{stats.totalContactsUnread}</h4>
            <span className="text-gray-500 text-[10px] block mt-1">• Customer enquiries pending</span>
          </div>
        </div>
      )}

      {/* Dashboard sidebar layout / Tabs selectors */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
        {/* Navigation Sidebar */}
        <div className="bg-[#121316] border border-zinc-900/60 p-4 rounded-2xl lg:col-span-1 flex flex-col gap-1.5">
          {[
            { id: "analytics", label: "Overview panel" },
            { id: "menu", label: "Menu Catalog" },
            { id: "deals", label: "Special Offers" },
            { id: "orders", label: "Customer Orders" },
            { id: "contacts", label: "Contact Inbox" }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`w-full text-left font-display text-xs font-bold uppercase tracking-wider py-2.5 px-4 rounded-xl transition-all ${
                activeTab === tab.id
                  ? "bg-brand-red text-white shadow-md"
                  : "text-gray-400 hover:text-white hover:bg-zinc-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Dynamic Catalog Area */}
        <div className="lg:col-span-4 bg-[#121316] border border-zinc-900 rounded-2xl p-6 min-h-[500px]">
          
          {/* ==================================================== */}
          {/* TAB: ANALYTICS / OVERVIEW PROFILE */}
          {/* ==================================================== */}
          {activeTab === "analytics" && (
            <div>
              <h3 className="font-display font-bold text-lg text-white mb-6 border-b border-zinc-900 pb-3">Latest Orders Pipeline</h3>
              {orders.length === 0 ? (
                <div className="text-center py-20">
                  <p className="text-gray-400 font-medium text-xs">No orders have been recorded in the session yet.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {orders.slice(0, 5).map((order) => (
                    <div
                      key={order.id}
                      className="bg-black border border-zinc-900 p-4 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="bg-zinc-900 border border-zinc-800 text-brand-red font-mono px-2.5 py-1 rounded text-xs leading-none font-black">
                            {order.id}
                          </span>
                          <span className="text-gray-500 font-mono text-[10px]">
                            {new Date(order.createdAt).toLocaleTimeString()}
                          </span>
                        </div>
                        <h4 className="text-white text-sm font-bold mt-2 leading-none">{order.customerName} ({order.phone})</h4>
                        <span className="text-gray-400 text-xs block mt-1 font-light leading-snug">
                          {order.items.map((it) => `${it.name} x${it.quantity}`).join(", ")}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-white font-display font-semibold text-sm">Rs. {order.total}</span>
                        <span className={`px-2.5 py-1 text-[9px] uppercase font-extrabold tracking-wider rounded-full border ${
                          order.status === "pending" ? "text-yellow-500 bg-yellow-500/10 border-yellow-500/30" :
                          order.status === "delivered" ? "text-emerald-500 bg-emerald-500/10 border-emerald-500/30" :
                          order.status === "cancelled" ? "text-red-500 bg-red-500/10 border-red-500/30" :
                          "text-[#ea1d2c] bg-brand-red/10 border-brand-red/30"
                        }`}>
                          {order.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ==================================================== */}
          {/* TAB: MENU MANAGER GRID */}
          {/* ==================================================== */}
          {activeTab === "menu" && (
            <div>
              <div className="flex items-center justify-between border-b border-zinc-900 pb-3 mb-6">
                <h3 className="font-display font-bold text-lg text-white">Food Catalog</h3>
                <button
                  onClick={() => {
                    setEditingFood(null);
                    setFoodName("");
                    setFoodDesc("");
                    setFoodPrice("");
                    setFoodCategory("Burgers");
                    setFoodImage("");
                    setFoodTags("");
                    setIsFoodModalOpen(true);
                  }}
                  className="bg-brand-red hover:bg-brand-red-hover text-white text-xs font-bold px-3 py-2 rounded-lg flex items-center gap-1.5 cursor-pointer shadow"
                >
                  <Plus className="w-4 h-4" /> Add Food Item
                </button>
              </div>

              {/* Grid List */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {menuItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-black border border-zinc-900 rounded-xl overflow-hidden p-3.5 flex flex-col justify-between"
                  >
                    <div>
                      <img
                        src={item.image}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-32 object-cover rounded-lg bg-zinc-900 mb-3"
                      />
                      <span className="text-brand-red text-[9px] uppercase font-bold">{item.category}</span>
                      <h4 className="text-white text-xs font-bold truncate leading-tight mt-1">{item.name}</h4>
                      <p className="text-gray-500 text-[10px] mt-1.5 leading-relaxed line-clamp-3">{item.description}</p>
                    </div>

                    <div className="flex items-center justify-between border-t border-zinc-900 pt-3 mt-4">
                      <strong className="text-white text-sm">Rs. {item.price}</strong>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleOpenEditFood(item)}
                          className="p-1.5 bg-zinc-905 border border-zinc-800 rounded hover:bg-zinc-805 hover:text-brand-red transition-all cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteFood(item.id)}
                          className="p-1.5 bg-zinc-905 border border-zinc-800 rounded hover:bg-brand-red hover:text-white transition-all cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================================================== */}
          {/* TAB: DEALS MANAGER PANEL */}
          {/* ==================================================== */}
          {activeTab === "deals" && (
            <div>
              <div className="flex items-center justify-between border-b border-zinc-900 pb-3 mb-6">
                <h3 className="font-display font-bold text-lg text-white">Discount Packages</h3>
                <button
                  onClick={() => {
                    setEditingDeal(null);
                    setDealTitle("");
                    setDealDesc("");
                    setDealPrice("");
                    setDealDiscPrice("");
                    setDealImage("");
                    setIsDealModalOpen(true);
                  }}
                  className="bg-brand-red hover:bg-brand-red-hover text-white text-xs font-bold px-3 py-2 rounded-lg flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Create Deal Combo
                </button>
              </div>

              {/* Grid List */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {deals.map((deal) => (
                  <div
                    key={deal.id}
                    className="bg-black border border-zinc-900 rounded-xl overflow-hidden p-3.5 flex flex-col justify-between"
                  >
                    <div>
                      <img
                        src={deal.image}
                        alt={deal.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-32 object-cover rounded-lg bg-zinc-900 mb-3"
                      />
                      <h4 className="text-white text-xs font-bold truncate leading-tight">{deal.title}</h4>
                      <p className="text-gray-500 text-[10px] mt-1.5 leading-relaxed line-clamp-3">{deal.description}</p>
                    </div>

                    <div className="flex items-center justify-between border-t border-zinc-900 pt-3 mt-4">
                      <div>
                        <span className="text-gray-550 text-[10px] line-through block leading-none">Rs.{deal.price}</span>
                        <strong className="text-brand-red text-sm block mt-0.5">Rs.{deal.discountPrice}</strong>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleOpenEditDeal(deal)}
                          className="p-1.5 bg-zinc-905 border border-zinc-800 rounded hover:bg-zinc-805 hover:text-brand-red transition-all cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteDeal(deal.id)}
                          className="p-1.5 bg-zinc-905 border border-zinc-800 rounded hover:bg-brand-red hover:text-white transition-all cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================================================== */}
          {/* TAB: ORDERS MANAGER QUEUE */}
          {/* ==================================================== */}
          {activeTab === "orders" && (
            <div>
              <h3 className="font-display font-bold text-lg text-white mb-6 border-b border-zinc-900 pb-3">Complete Processing Queue</h3>
              {orders.length === 0 ? (
                <div className="text-center py-20">
                  <p className="text-gray-400 font-medium text-xs">Queue is entirely clear right now!</p>
                </div>
              ) : (
                <div className="flex flex-col gap-6">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="bg-black border border-zinc-900 rounded-xl p-5 flex flex-col gap-4 relative"
                    >
                      {/* Flex rows */}
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="bg-[#121316] text-brand-red border border-zinc-800 px-2.5 py-1 text-xs font-mono font-black rounded">
                              {order.id}
                            </span>
                            <span className="text-gray-500 font-mono text-[10px]">
                              {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString()}
                            </span>
                          </div>
                          <div className="mt-3">
                            <h4 className="text-white text-sm font-bold block">{order.customerName}</h4>
                            <span className="text-gray-400 font-bold block mt-1 hover:text-brand-red cursor-pointer">
                              <a href={`tel:${order.phone}`}>{order.phone}</a>
                            </span>
                          </div>
                        </div>

                        {/* State selector dropdown inputs */}
                        <div className="flex flex-col sm:items-end gap-1.5">
                          <label className="text-[9px] uppercase font-bold text-gray-400 block leading-none">Transition Phase</label>
                          <select
                            value={order.status}
                            aria-label={`Update status for Order ${order.id}`}
                            onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value as any)}
                            className="bg-zinc-900 text-white rounded px-2 py-1.5 text-xs border border-zinc-800 focus:outline-none focus:border-brand-red font-semibold cursor-pointer"
                          >
                            <option value="pending">Pending Receipt</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="preparing">Preparing Food</option>
                            <option value="on_the_way">On The Way</option>
                            <option value="delivered">Delivered Successfully</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </div>
                      </div>

                      {/* Detail tallies */}
                      <div className="border-t border-b border-zinc-900/60 py-3 text-xs flex flex-col gap-1">
                        <span className="text-[9px] uppercase text-gray-500 font-extrabold tracking-wider leading-none block mb-1">
                          Items Detail Tally
                        </span>
                        {order.items.map((it, idx) => (
                          <div key={idx} className="flex justify-between font-medium">
                            <span className="text-gray-300">
                              {it.name} <strong className="text-brand-red font-mono">x {it.quantity}</strong>
                            </span>
                            <span className="text-white font-semibold">Rs. {it.price * it.quantity}</span>
                          </div>
                        ))}
                      </div>

                      {/* Customer Address Details */}
                      <div>
                        {order.deliveryType === "delivery" ? (
                          <p className="text-gray-400 text-xs flex items-start gap-1 font-light leading-relaxed">
                            <MapPin className="w-4 h-4 text-brand-red shrink-0" />
                            <strong>Shipping Address:</strong> {order.address}
                          </p>
                        ) : (
                          <p className="text-emerald-500 text-xs font-bold leading-relaxed">
                            • self Pickup chosen by customer
                          </p>
                        )}
                      </div>

                      {/* Sum highlights */}
                      <div className="flex justify-between items-center text-xs pt-2 border-t border-zinc-900">
                        <span className="text-gray-400 lowercase italic">Payment Selection: COD</span>
                        <strong className="text-white text-sm">Grand Total Paid: Rs. {order.total}</strong>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ==================================================== */}
          {/* TAB: CONTACT INBOX */}
          {/* ==================================================== */}
          {activeTab === "contacts" && (
            <div>
              <h3 className="font-display font-bold text-lg text-white mb-6 border-b border-zinc-900 pb-3">Contact Inbox Drawer</h3>
              {contacts.length === 0 ? (
                <div className="text-center py-20">
                  <p className="text-gray-400 font-medium text-xs font-mono">Inbox is currently empty.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {contacts.map((msg) => (
                    <div
                      key={msg.id}
                      className={`border p-5 rounded-xl flex flex-col justify-between gap-4 transition-all duration-300 ${
                        msg.isRead ? "bg-black/40 border-zinc-900" : "bg-[#16171a] border-brand-red/30 shadow-sm"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row justify-between items-start gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-white font-bold text-sm block">{msg.name}</span>
                            {!msg.isRead && (
                              <span className="bg-brand-red text-white text-[8px] font-black tracking-widest uppercase px-1.5 py-0.5 rounded-full animate-pulse">
                                NEW
                              </span>
                            )}
                          </div>
                          <span className="text-gray-500 text-xs block mt-1 hover:text-brand-red cursor-pointer">
                            <a href={`mailto:${msg.email}`}>{msg.email}</a> | <a href={`tel:${msg.phone}`}>{msg.phone}</a>
                          </span>
                        </div>

                        <span className="text-[10px] uppercase text-gray-500 font-mono">
                          {new Date(msg.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      <p className="text-gray-300 text-xs italic font-light leading-relaxed">
                        "{msg.message}"
                      </p>

                      <div className="flex justify-end gap-2 border-t border-zinc-900/60 pt-3">
                        {!msg.isRead && (
                          <button
                            onClick={() => handleMarkMessageRead(msg.id)}
                            className="bg-emerald-600 hover:bg-emerald-505 text-white text-[10px] font-bold px-3 py-1.5 rounded flex items-center gap-1 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" /> Mark as Read
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteMessage(msg.id)}
                          className="bg-zinc-900 border border-zinc-800 text-gray-400 hover:text-white text-[10px] font-bold px-3 py-1.5 rounded flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete message
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      </div>

      {/* ==================================================== */}
      {/* MODAL: EXQUISITE MULTI-FORM FOR FOOD ITEMS */}
      {/* ==================================================== */}
      {isFoodModalOpen && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4 backdrop-blur-sm overflow-y-auto">
          <div className="bg-[#121316] border border-zinc-800 max-w-lg w-full rounded-2xl p-6 sm:p-8 relative">
            
            <button
              id="add-food-close-btn"
              type="button"
              onClick={() => { setIsFoodModalOpen(false); setEditingFood(null); }}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white hover:bg-brand-red hover:border-brand-red bg-zinc-900 border border-zinc-800 p-2 rounded-full transition-all duration-200 cursor-pointer flex items-center justify-center shadow"
              title="Close form"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-display font-bold text-lg text-white mb-6">
              {editingFood ? "Edit Catalog Item" : "Add Food Item"}
            </h3>

            <form onSubmit={handleSaveFood} className="flex flex-col gap-4">
              <div>
                <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Item Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ghousia Volcano Blast Burger"
                  value={foodName}
                  onChange={(e) => setFoodName(e.target.value)}
                  className="w-full bg-zinc-950 text-white placeholder-gray-650 rounded-lg px-4 py-2 text-xs border border-zinc-800 focus:outline-none focus:border-brand-red font-medium"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Detailed Description</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Write chef's detailed ingredients list, cheese specifications..."
                  value={foodDesc}
                  onChange={(e) => setFoodDesc(e.target.value)}
                  className="w-full bg-zinc-950 text-white placeholder-gray-650 rounded-lg p-4 text-xs border border-zinc-800 focus:outline-none focus:border-brand-red font-medium resize-none leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Price (Rs.)</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 450"
                    value={foodPrice}
                    onChange={(e) => setFoodPrice(e.target.value)}
                    className="w-full bg-zinc-950 text-white placeholder-gray-650 rounded-lg px-4 py-2 text-xs border border-zinc-800 focus:outline-none focus:border-brand-red font-medium"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Category</label>
                  <select
                    value={foodCategory}
                    onChange={(e) => setFoodCategory(e.target.value as any)}
                    className="w-full bg-zinc-950 text-white roundedpx-4 py-2 text-xs border border-zinc-800 focus:outline-none focus:border-brand-red font-medium cursor-pointer"
                  >
                    <option value="Burgers">Burgers</option>
                    <option value="Pizzas">Pizzas</option>
                    <option value="Fried Chicken">Fried Chicken</option>
                    <option value="Sides">Sides</option>
                    <option value="Beverages">Beverages</option>
                  </select>
                </div>
              </div>

              {/* Cover Image Upload (URL or Base64 binary) */}
              <div>
                <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">
                  Upload Food Image Source (Format: URL or upload image file)
                </label>
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/... or upload below"
                  value={foodImage}
                  onChange={(e) => setFoodImage(e.target.value)}
                  className="w-full bg-zinc-950 text-white placeholder-gray-650 rounded-lg px-4 py-2 text-xs border border-zinc-800 focus:outline-none focus:border-brand-red font-medium"
                />
                
                {/* File input fallback (creates direct base64 encoded source) */}
                <div className="mt-2 text-left">
                  <span className="text-[9px] text-gray-500">OR Upload Dynamic Image File:</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="block w-full mt-1.5 text-xs text-gray-400 file:mr-4 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-[10px] file:font-bold file:uppercase file:bg-brand-red file:text-white hover:file:bg-brand-red-hover file:cursor-pointer"
                  />
                </div>
              </div>

              {/* Tag labels comma list */}
              <div>
                <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Tags (Comma Separated)</label>
                <input
                  type="text"
                  placeholder="Chef Special, Spicy, Double Crust"
                  value={foodTags}
                  onChange={(e) => setFoodTags(e.target.value)}
                  className="w-full bg-zinc-950 text-white placeholder-gray-650 rounded-lg px-4 py-2 text-xs border border-zinc-800 focus:outline-none focus:border-brand-red font-medium"
                />
              </div>

              <div className="flex gap-3 mt-4">
                <button
                  id="add-food-cancel-btn"
                  type="button"
                  onClick={() => { setIsFoodModalOpen(false); setEditingFood(null); }}
                  className="flex-1 bg-zinc-900 hover:bg-zinc-805 text-gray-400 hover:text-white border border-zinc-805 py-3 rounded-lg text-xs font-bold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="add-food-submit-btn"
                  type="submit"
                  className="flex-[2] bg-brand-red hover:bg-brand-red-hover text-white py-3 rounded-lg text-xs font-bold transition-all shadow cursor-pointer text-center"
                >
                  Save Menu Item Parameters
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


      {/* ==================================================== */}
      {/* MODAL: DEALS FORM */}
      {/* ==================================================== */}
      {isDealModalOpen && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4 backdrop-blur-sm overflow-y-auto">
          <div className="bg-[#121316] border border-zinc-800 max-w-lg w-full rounded-2xl p-6 sm:p-8 relative">
            
            <button
              id="add-deal-close-btn"
              type="button"
              onClick={() => { setIsDealModalOpen(false); setEditingDeal(null); }}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white hover:bg-brand-red hover:border-brand-red bg-zinc-900 border border-zinc-805 p-2 rounded-full transition-all duration-200 cursor-pointer flex items-center justify-center shadow"
              title="Close form"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-display font-bold text-lg text-white mb-6">
              {editingDeal ? "Edit Saver Deal Package" : "Create Saver Deal Combo"}
            </h3>

            <form onSubmit={handleSaveDeal} className="flex flex-col gap-4">
              <div>
                <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Deal Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Weekend Mega Monster Deal"
                  value={dealTitle}
                  onChange={(e) => setDealTitle(e.target.value)}
                  className="w-full bg-zinc-950 text-white placeholder-gray-650 rounded-lg px-4 py-2 text-xs border border-zinc-800 focus:outline-none focus:border-brand-red font-medium"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Deal Combo Description</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Describe included items (e.g. 1 Large pizza + 3 chicken pieces + loaded fries)"
                  value={dealDesc}
                  onChange={(e) => setDealDesc(e.target.value)}
                  className="w-full bg-zinc-950 text-white placeholder-gray-650 rounded-lg p-4 text-xs border border-zinc-800 focus:outline-none focus:border-brand-red font-medium resize-none leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Original Price (Rs.)</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 1950"
                    value={dealPrice}
                    onChange={(e) => setDealPrice(e.target.value)}
                    className="w-full bg-zinc-950 text-white placeholder-gray-650 rounded-lg px-4 py-2 text-xs border border-zinc-800 focus:outline-none focus:border-brand-red font-medium"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Discount Price (Rs.)</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 1499"
                    value={dealDiscPrice}
                    onChange={(e) => setDealDiscPrice(e.target.value)}
                    className="w-full bg-zinc-950 text-white placeholder-gray-650 rounded-lg px-4 py-2 text-xs border border-zinc-800 focus:outline-none focus:border-brand-red font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">
                  Upload Cover Image URL (or upload image below)
                </label>
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/... or upload below"
                  value={dealImage}
                  onChange={(e) => setDealImage(e.target.value)}
                  className="w-full bg-zinc-950 text-white placeholder-gray-640 rounded-lg px-4 py-2 text-xs border border-zinc-800 focus:outline-none focus:border-brand-red font-medium"
                />
                
                <div className="mt-2 text-left">
                  <span className="text-[9px] text-gray-500">OR Upload Dynamic Image File:</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleDealImageUpload}
                    className="block w-full mt-1.5 text-xs text-gray-400 file:mr-4 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-[10px] file:font-bold file:uppercase file:bg-brand-red file:text-white hover:file:bg-brand-red-hover file:cursor-pointer"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-4">
                <button
                  id="add-deal-cancel-btn"
                  type="button"
                  onClick={() => { setIsDealModalOpen(false); setEditingDeal(null); }}
                  className="flex-1 bg-zinc-900 hover:bg-zinc-805 text-gray-400 hover:text-white border border-zinc-805 py-3 rounded-lg text-xs font-bold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="add-deal-submit-btn"
                  type="submit"
                  className="flex-[2] bg-brand-red hover:bg-brand-red-hover text-white py-3 rounded-lg text-xs font-bold transition-all shadow cursor-pointer text-center"
                >
                  Save Deal combo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* BEAUTIFUL CUSTOM COMPLIANT CONFIRMATION DIALOG MODAL */}
      {/* ==================================================== */}
      {confirmDeleteState.isOpen && (
        <div className="fixed inset-0 bg-black/95 z-[100] flex items-center justify-center p-4 backdrop-blur-md">
          <div className="bg-[#121316] border border-zinc-805 max-w-sm w-full rounded-2xl p-6 relative shadow-crimson-heavy text-center animate-pulse">
            <div className="w-12 h-12 bg-brand-red/10 text-brand-red rounded-full flex items-center justify-center mx-auto mb-4 border border-brand-red/20">
              <Trash2 className="w-6 h-6 text-brand-red" />
            </div>
            
            <h3 className="font-display font-black text-lg text-white uppercase tracking-tight mb-2">
              {confirmDeleteState.title}
            </h3>
            <p className="text-gray-400 text-xs leading-relaxed mb-6">
              {confirmDeleteState.message}
            </p>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmDeleteState({ isOpen: false, id: "", type: null, title: "", message: "" })}
                className="flex-1 bg-zinc-900 hover:bg-zinc-805 text-gray-400 hover:text-white border border-zinc-800 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer text-center"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeConfirmedDelete}
                className="flex-[1.5] bg-brand-red hover:bg-brand-red-hover text-white py-2.5 rounded-lg text-xs font-bold transition-all shadow cursor-pointer text-center"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </section>
  );
}
