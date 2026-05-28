import { useState, useEffect } from "react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import About from "./components/About";
import Menu from "./components/Menu";
import Deals from "./components/Deals";
import Gallery from "./components/Gallery";
import Reviews from "./components/Reviews";
import Contacts from "./components/Contacts";
import CartCheckout from "./components/CartCheckout";
import AuthModal from "./components/AuthModal";
import AdminPanel from "./components/AdminPanel";
import { FoodItem, Deal, Review, CartItem, Order, User } from "./types";
import { Sparkles, Utensils, MessageCircle, MapPin } from "lucide-react";
import logoImg from "./assets/images/ghousia_logo_1779643786466.png";

export default function App() {
  const [activeSection, setActiveSection] = useState("home");
  const [cartCount, setCartCount] = useState(0);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isAdminView, setIsAdminView] = useState(false);

  // DB datasets loaded dynamically
  const [menuItems, setMenuItems] = useState<FoodItem[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loadingMenu, setLoadingMenu] = useState(true);
  const [loadingDeals, setLoadingDeals] = useState(true);

  // Authenticated State
  const [token, setToken] = useState<string | null>(localStorage.getItem("ghousia_token"));
  const [user, setUser] = useState<User | null>(null);

  // Parse logged in profile properties on launch
  const checkCurrentUserProfile = async (currentAuthToken: string) => {
    try {
      const res = await fetch("/api/auth/me", {
        headers: { Authorization: `Bearer ${currentAuthToken}` }
      });
      if (res.ok) {
        const body = await res.json();
        setUser(body.user);
      } else {
        // Stale session
        handleLogout();
      }
    } catch (e) { console.error("Session authentication parse error", e); }
  };

  useEffect(() => {
    if (token) {
      checkCurrentUserProfile(token);
    }
  }, [token]);

  // Load datasets
  const fetchFrontMenu = async () => {
    try {
      setLoadingMenu(true);
      const res = await fetch("/api/menu");
      if (res.ok) {
        const menu = await res.json();
        setMenuItems(menu);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingMenu(false);
    }
  };

  const fetchFrontDeals = async () => {
    try {
      setLoadingDeals(true);
      const res = await fetch("/api/deals");
      if (res.ok) {
        const dls = await res.json();
        setDeals(dls);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingDeals(false);
    }
  };

  const fetchFrontReviews = async () => {
    try {
      const res = await fetch("/api/reviews");
      if (res.ok) {
        const revs = await res.json();
        setReviews(revs);
      }
    } catch (e) { console.error(e); }
  };

  useEffect(() => {
    fetchFrontMenu();
    fetchFrontDeals();
    fetchFrontReviews();
  }, []);

  // Update Cart Count
  useEffect(() => {
    const totalCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
    setCartCount(totalCount);
  }, [cartItems]);

  const handleAddToCart = (item: FoodItem) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.foodItem.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.foodItem.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { foodItem: item, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const handleAddDealToCart = (deal: Deal) => {
    // Generate a virtual food item representation for unified cart structure
    const virtualItem: FoodItem = {
      id: deal.id,
      name: `Promo Combo: ${deal.title}`,
      description: deal.description,
      price: deal.discountPrice,
      image: deal.image,
      category: "Deals",
      isAvailable: true
    };

    setCartItems((prev) => {
      const existing = prev.find((i) => i.foodItem.id === virtualItem.id);
      if (existing) {
        return prev.map((i) =>
          i.foodItem.id === virtualItem.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { foodItem: virtualItem, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (itemId: string, qty: number, isDeal?: boolean) => {
    if (qty <= 0) {
      handleRemoveItem(itemId, isDeal);
      return;
    }
    setCartItems((prev) =>
      prev.map((i) => (i.foodItem.id === itemId ? { ...i, quantity: qty } : i))
    );
  };

  const handleRemoveItem = (itemId: string, isDeal?: boolean) => {
    setCartItems((prev) => prev.filter((i) => i.foodItem.id !== itemId));
  };

  const handleAuthSuccess = (newToken: string, authedUser: any) => {
    setToken(newToken);
    setUser(authedUser);
    localStorage.setItem("ghousia_token", newToken);
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("ghousia_token");
    setIsAdminView(false);
  };

  // Dispatch Contact Messages
  const handleContactSubmit = async (msg: { name: string; email: string; phone: string; message: string }) => {
    try {
      const res = await fetch("/api/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(msg)
      });
      return res.ok;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  // Place Orders into system
  const handleOrderSubmit = async (details: {
    customerName: string;
    phone: string;
    address: string;
    deliveryType: "delivery" | "pickup";
    paymentMethod: "cod" | "online";
  }) => {
    const payload = {
      ...details,
      userId: user?.id || null,
      items: cartItems.map((item) => ({
        id: item.foodItem.id,
        name: item.foodItem.name,
        price: item.foodItem.price,
        quantity: item.quantity
      })),
      subtotal: cartItems.reduce((sum, item) => sum + item.foodItem.price * item.quantity, 0),
      deliveryCharges: details.deliveryType === "delivery" ? 120 : 0,
      total: cartItems.reduce((sum, item) => sum + item.foodItem.price * item.quantity, 0) + (details.deliveryType === "delivery" ? 120 : 0)
    };

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const order: Order = await res.json();
        setCartItems([]); // Clear local shopping basket
        return order;
      }
      return null;
    } catch (e) {
      console.error("Order submission failure", e);
      return null;
    }
  };

  // Submit Reviews
  const handleReviewSubmit = async (rev: { userName: string; rating: number; comment: string }) => {
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rev)
      });
      if (res.ok) {
        fetchFrontReviews(); // refresh feeds
        return true;
      }
      return false;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const isAdmin = user?.role === "admin";

  return (
    <div className="bg-[#0b0c10] text-white selection:bg-brand-red selection:text-white antialiased min-h-screen">
      
      {/* Central Navigation Host */}
      <Header
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        user={user}
        onLogout={handleLogout}
        onOpenAuth={() => setIsAuthOpen(true)}
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        onOpenAdmin={() => setIsAdminView(true)}
        isAdmin={isAdmin}
      />

      {isAdminView && token ? (
        /* Render Administrative Console */
        <AdminPanel
          token={token}
          onBackToMain={() => setIsAdminView(false)}
        />
      ) : (
        /* Standard Landing Frontend View layers */
        <main>
          {/* Animated Cinematic Hero Banner overlay */}
          <Hero onOrderNowClick={() => {
            setActiveSection("menu");
            document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
          }} />

          {/* About us legacy presentation */}
          <About />

          {/* Food Catalog grid with Search index filtration */}
          <Menu
            menuItems={menuItems}
            onAddToCart={handleAddToCart}
            isLoading={loadingMenu}
          />

          {/* Special Deals block */}
          <Deals
            deals={deals}
            onAddDealToCart={handleAddDealToCart}
            isLoading={loadingDeals}
          />

          {/* Gallery closeup grid */}
          <Gallery />

          {/* Customer Reviews feeds & form submission */}
          <Reviews
            reviews={reviews}
            onSubmitReview={handleReviewSubmit}
          />

          {/* Complete Contact sections, Hours calendar, Google Maps widget */}
          <Contacts onSubmitContact={handleContactSubmit} />
        </main>
      )}

      {/* Exquisite Footer footer representing social links */}
      <footer className="bg-black border-t border-zinc-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Branding Block */}
          <div>
            <div className="flex items-center gap-2">
              <img
                src={logoImg}
                alt="New Ghousia"
                className="w-10 h-10 rounded-full object-cover bg-zinc-950 border border-brand-red/30 p-0.5 shadow"
                referrerPolicy="no-referrer"
              />
              <h4 className="font-display font-extrabold text-sm text-white uppercase tracking-tight">NEW GHOUSIA</h4>
            </div>
            <p className="text-gray-500 text-xs mt-3 leading-relaxed font-light">
              Premium Karachi street fast food blends. Our specialty Melted Lava Burgers and Crown Crust Pizza varieties will 
              keep you longing for more. Freshness is 100% locked!
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h5 className="text-white font-display text-xs uppercase font-extrabold tracking-widest mb-4">Quick Links</h5>
            <ul className="flex flex-col gap-2.5 text-xs font-medium text-gray-400">
              <li><a href="#home" className="hover:text-brand-red transition-all">Home</a></li>
              <li><a href="#about" className="hover:text-brand-red transition-all">About Ghausia</a></li>
              <li><a href="#menu" className="hover:text-brand-red transition-all">Menu Cards</a></li>
              <li><a href="#deals" className="hover:text-brand-red transition-all">Mega Savings</a></li>
            </ul>
          </div>

          {/* Hotline contacts */}
          <div>
            <h5 className="text-white font-display text-xs uppercase font-extrabold tracking-widest mb-4">Branch Support</h5>
            <ul className="flex flex-col gap-2 text-xs text-gray-400">
              <li> Karachi, Pakistan</li>
              <li className="font-bold text-white mt-1">☎ 03432969639</li>
              <li>✉ info@ghousia.com</li>
            </ul>
          </div>

          {/* Opening Calendar */}
          <div>
            <h5 className="text-white font-display text-xs uppercase font-extrabold tracking-widest mb-4">Ghausia Kitchen Hours</h5>
            <p className="text-gray-400 text-xs font-light leading-relaxed">
              We bake, broast, and grill round the clock to satisfy your high-temperature cravings!
            </p>
            <span className="text-brand-red font-bold text-xs mt-2 block">12:00 PM – 2:00 AM Daily</span>
          </div>

        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-zinc-900 mt-8 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-gray-500">
          <p>© 2026 New Ghausia Fast Food. Built with absolute premium craftsmanship.</p>
          <div className="flex gap-4">
            <span className="hover:text-brand-red transition-all cursor-pointer">Facebook</span>
            <span className="hover:text-brand-red transition-all cursor-pointer">Instagram</span>
            <span className="hover:text-brand-red transition-all cursor-pointer">WhatsApp Dispatch</span>
          </div>
        </div>
      </footer>

      {/* Interactive Slidover Shopping Cart drawer and checkouts */}
      <CartCheckout
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onSubmitOrder={handleOrderSubmit}
        user={user}
      />

      {/* User Login/Register Modal Popup with Tester Admin shortcuts */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

    </div>
  );
}
