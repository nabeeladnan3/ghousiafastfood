import { Router, Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { DbStore } from "./db_store";
import { Order, OrderItem } from "../types";

export const apiRouter = Router();

const JWT_SECRET = process.env.JWT_SECRET || "new-ghousia-secret-key-12345";

// Extend Request interface to include user
export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    name: string;
    email: string;
    phone: string;
    role: "admin" | "customer";
  };
}

// Global Authentication Middleware
export function authenticateToken(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    res.status(401).json({ error: "Access token is missing" });
    return;
  }

  jwt.verify(token, JWT_SECRET, (err, decodedUser) => {
    if (err) {
      res.status(403).json({ error: "Token is invalid or expired" });
      return;
    }
    req.user = decodedUser as AuthenticatedRequest["user"];
    next();
  });
}

// Admin authorization shield middleware
export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  if (!req.user || req.user.role !== "admin") {
    res.status(403).json({ error: "Access forbidden. Admin privilege required." });
    return;
  }
  next();
}

// ----------------------------------------------------
// AUTH ENDPOINTS
// ----------------------------------------------------

apiRouter.post("/auth/signup", async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !phone || !password) {
      res.status(400).json({ error: "All credentials (name, email, phone, password) are required" });
      return;
    }

    const existingUser = DbStore.getUserByEmail(email);
    if (existingUser) {
      res.status(400).json({ error: "Email already registered across Ghausia database" });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = DbStore.addUser({
      name,
      email,
      phone,
      passwordHash
    });

    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ error: "Internal server error during registration" });
  }
});

apiRouter.post("/auth/login", async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: "Email and password are required" });
      return;
    }

    const user = DbStore.getUserByEmail(email);
    if (!user) {
      res.status(400).json({ error: "Invalid email or password" });
      return;
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      res.status(400).json({ error: "Invalid email or password" });
      return;
    }

    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(200).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Internal server error during login validation" });
  }
});

apiRouter.get("/auth/me", authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  res.json({ user: req.user });
});

// ----------------------------------------------------
// MENU ITEM ENDPOINTS
// ----------------------------------------------------

apiRouter.get("/menu", (req: Request, res: Response): void => {
  res.json(DbStore.getMenu());
});

apiRouter.post("/menu", authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const { name, description, price, category, image, tags } = req.body;
    if (!name || !description || price === undefined || !category || !image) {
      res.status(400).json({ error: "Incomplete menu payload structure" });
      return;
    }

    const newItem = DbStore.addMenuItem({
      name,
      description,
      price: Number(price),
      category,
      image,
      tags: Array.isArray(tags) ? tags : [],
      isAvailable: true,
      rating: 4.5
    });

    res.status(201).json(newItem);
  } catch (error) {
    res.status(500).json({ error: "Failed to inject menu dynamic item" });
  }
});

apiRouter.put("/menu/:id", authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const { id } = req.params;
    const updateResult = DbStore.updateMenuItem(id, req.body);
    if (!updateResult) {
      res.status(404).json({ error: "Menu item not found" });
      return;
    }
    res.json(updateResult);
  } catch (error) {
    res.status(500).json({ error: "Failed to update menu item" });
  }
});

apiRouter.delete("/menu/:id", authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const { id } = req.params;
    DbStore.deleteMenuItem(id);
    res.json({ success: true, message: "Menu item evicted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete menu item" });
  }
});

// ----------------------------------------------------
// DEALS ENDPOINTS
// ----------------------------------------------------

apiRouter.get("/deals", (req: Request, res: Response): void => {
  res.json(DbStore.getDeals());
});

apiRouter.post("/deals", authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const { title, description, price, discountPrice, image, items } = req.body;
    if (!title || !description || price === undefined || discountPrice === undefined || !image) {
      res.status(400).json({ error: "Incomplete deal payload structure" });
      return;
    }

    const newDeal = DbStore.addDeal({
      title,
      description,
      price: Number(price),
      discountPrice: Number(discountPrice),
      image,
      isAvailable: true,
      items: Array.isArray(items) ? items : []
    });

    res.status(201).json(newDeal);
  } catch (error) {
    res.status(500).json({ error: "Failed to inject deal" });
  }
});

apiRouter.put("/deals/:id", authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const { id } = req.params;
    const updateResult = DbStore.updateDeal(id, req.body);
    if (!updateResult) {
      res.status(404).json({ error: "Deal not found" });
      return;
    }
    res.json(updateResult);
  } catch (error) {
    res.status(500).json({ error: "Failed to update deal parameters" });
  }
});

apiRouter.delete("/deals/:id", authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const { id } = req.params;
    DbStore.deleteDeal(id);
    res.json({ success: true, message: "Deal evicted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete deal" });
  }
});

// ----------------------------------------------------
// REVIEWS ENDPOINTS
// ----------------------------------------------------

apiRouter.get("/reviews", (req: Request, res: Response): void => {
  res.json(DbStore.getReviews());
});

apiRouter.post("/reviews", (req: Request, res: Response): void => {
  try {
    const { userName, rating, comment } = req.body;
    if (!userName || !rating || !comment) {
      res.status(400).json({ error: "Name, rating and review feedback are mandatory" });
      return;
    }

    const review = DbStore.addReview({
      userName,
      rating: Number(rating),
      comment
    });

    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ error: "Failed to persist review feedback" });
  }
});

apiRouter.delete("/reviews/:id", authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response): void => {
  try {
    DbStore.deleteReview(req.params.id);
    res.json({ success: true, message: "Review cleared successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete review" });
  }
});

// ----------------------------------------------------
// CONTACT MESSAGES ENDPOINTS
// ----------------------------------------------------

apiRouter.get("/contacts", authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response): void => {
  res.json(DbStore.getContacts());
});

apiRouter.post("/contacts", (req: Request, res: Response): void => {
  try {
    const { name, email, phone, message } = req.body;
    if (!name || !email || !phone || !message) {
      res.status(400).json({ error: "Full contact detail attributes (name, email, phone, message) are required" });
      return;
    }

    const feedback = DbStore.addContact({ name, email, phone, message });
    res.status(201).json(feedback);
  } catch (error) {
    res.status(500).json({ error: "Failed to save feedback dispatch parameters" });
  }
});

apiRouter.patch("/contacts/:id/read", authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const result = DbStore.markContactAsRead(req.params.id);
    if (!result) {
      res.status(404).json({ error: "Contact feedback thread not found" });
      return;
    }
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: "Failed to read update thread" });
  }
});

apiRouter.delete("/contacts/:id", authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response): void => {
  try {
    DbStore.deleteContact(req.params.id);
    res.json({ success: true, message: "Message deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete message" });
  }
});

// ----------------------------------------------------
// ORDERS ENDPOINTS
// ----------------------------------------------------

// Admin pulls all orders, customers pull their own orders
apiRouter.get("/orders", authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    if (req.user.role === "admin") {
      res.json(DbStore.getOrders());
    } else {
      res.json(DbStore.getOrdersByUserId(req.user.id));
    }
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch orders" });
  }
});

apiRouter.post("/orders", (req: AuthenticatedRequest, res: Response): void => {
  try {
    const { customerName, phone, address, deliveryType, paymentMethod, items, subtotal, deliveryCharges, total, userId } = req.body;

    if (!customerName || !phone || !address || !items || !items.length) {
      res.status(400).json({ error: "Missing essential order checkout fields" });
      return;
    }

    // Capture user id optionally from request
    const computedUserId = userId || undefined;

    const order = DbStore.addOrder({
      userId: computedUserId,
      customerName,
      phone,
      address,
      deliveryType: deliveryType || "delivery",
      paymentMethod: paymentMethod || "cod",
      items,
      subtotal: Number(subtotal),
      deliveryCharges: Number(deliveryCharges),
      total: Number(total)
    });

    res.status(201).json(order);
  } catch (error) {
    console.error("Order creation error:", error);
    res.status(500).json({ error: "Failed to register order into system" });
  }
});

apiRouter.patch("/orders/:id/status", authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      res.status(400).json({ error: "Status attribute is required" });
      return;
    }

    const updatedOrder = DbStore.updateOrderStatus(id, status);
    if (!updatedOrder) {
      res.status(404).json({ error: "Order not found" });
      return;
    }

    res.json(updatedOrder);
  } catch (error) {
    res.status(500).json({ error: "Failed to change order status" });
  }
});

apiRouter.delete("/orders/:id", authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response): void => {
  try {
    DbStore.deleteOrder(req.params.id);
    res.json({ success: true, message: "Order records evaporated successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete order" });
  }
});

// ----------------------------------------------------
// ADMIN ANALYTICS ENDPOINT
// ----------------------------------------------------

apiRouter.get("/dashboard/stats", authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const orders = DbStore.getOrders();
    const menu = DbStore.getMenu();
    const contacts = DbStore.getContacts();
    const users = DbStore.getUsers();

    // Sum totals
    const deliveredOrders = orders.filter((o) => o.status === "delivered");
    const totalRevenue = deliveredOrders.reduce((sum, o) => sum + o.total, 0);

    // Dynamic stats object
    res.json({
      totalOrders: orders.length,
      pendingOrders: orders.filter((o) => o.status === "pending").length,
      activeOrders: orders.filter((o) => o.status !== "delivered" && o.status !== "cancelled").length,
      totalRevenue,
      totalMenuItems: menu.length,
      totalContactsUnread: contacts.filter((c) => !c.isRead).length,
      totalCustomersCount: users.filter((u) => u.role === "customer").length,
      recentOrders: orders.slice(0, 5),
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to compile admin stats" });
  }
});

// ----------------------------------------------------
// CLOUDINARY / MOCK IMAGE UPLOADER ENDPOINT
// ----------------------------------------------------
// Direct base64 inline mock file saver to ensure 100% success on uploads without setup.
apiRouter.post("/upload", authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const { image } = req.body;
    if (!image) {
      res.status(400).json({ error: "Image payload expected in body" });
      return;
    }

    // In a real production setup we would use Cloudinary.
    // If CLOUDINARY_URL is present, we log or call, but to avoid external crash,
    // we return the image base64 directly, or a default gourmet Unsplash stock URL to be bullet-proof,
    // or the base64 string itself. Unsplash gourmet fast food burgers are fantastic default placeholders!
    // Let's check if the base64 string can be used immediately or if we should return it directly.
    // Yes, returning the base64 string makes the uploaded image FULLY VISIBLE across the app immediately!
    // This is amazing, it actually displays exactly what the admin uploaded!
    res.json({ url: image });
  } catch (error) {
    res.status(500).json({ error: "Upload payload parsing failure" });
  }
});
