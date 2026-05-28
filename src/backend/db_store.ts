import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import { FoodItem, Deal, Review, ContactMessage, Order, User } from "../types";

const DB_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DB_DIR, "restaurant_db.json");

// Default initial database seed
const INITIAL_DATABASE = {
  users: [
    {
      id: "u_admin",
      name: "Ghousia Admin",
      email: "newghousiafastfood@gmail.com",
      phone: "03432969639",
      role: "admin",
      passwordHash: "", // Will be dynamically computed on first initialization
      createdAt: "2026-05-24T00:00:00.000Z",
    }
  ] as Array<User & { passwordHash: string }>,
  menu: [
    {
      id: "f_1",
      name: "Ghousia Special Cheese Burger",
      description: "Premium double beef patty, melted double cheddar, lettuce, caramelized onions, and specialized signature Ghousia sauce.",
      price: 490,
      category: "Burgers",
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=800",
      isAvailable: true,
      rating: 4.8,
      tags: ["Chef Special", "Double Patty", "Beef"]
    },
    {
      id: "f_2",
      name: "Glow Chicken Zinger Burger",
      description: "Extra-crunchy golden chicken fillet, lettuce, signature mayo, and spicy chili glaze in a soft sesame bun.",
      price: 390,
      category: "Burgers",
      image: "https://images.unsplash.com/photo-1625813506062-0aeb1d7a094b?auto=format&fit=crop&q=80&w=800",
      isAvailable: true,
      rating: 4.7,
      tags: ["Bestseller", "Crispy", "Chicken"]
    },
    {
      id: "f_3",
      name: "Melted Lava Burger",
      description: "Crispy fried chicken fillet topped with a volcano of warm, flowing cheese sauce and house jalapeno relish.",
      price: 540,
      category: "Burgers",
      image: "https://images.unsplash.com/photo-1525059696034-4967a8e1dca2?auto=format&fit=crop&q=80&w=800",
      isAvailable: true,
      rating: 4.9,
      tags: ["Cheese Lover", "Spicy"]
    },
    {
      id: "f_4",
      name: "Chicken Tikka Supreme Pizza",
      description: "Smoky chunks of local chicken tikka, sweet red onions, bell peppers, premium mozzarella, and classic marinara.",
      price: 890,
      category: "Pizzas",
      image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=800",
      isAvailable: true,
      rating: 4.8,
      tags: ["Local Taste", "Medium 10\""]
    },
    {
      id: "f_5",
      name: "Ghousia Crown Crust Pizza",
      description: "A majestic pizza with a crown of cheese-filled meat kababs on the rim, rich seasoned chicken chunks, and olive topping.",
      price: 1390,
      category: "Pizzas",
      image: "https://images.unsplash.com/photo-1590947132387-155cc02f3212?auto=format&fit=crop&q=80&w=800",
      isAvailable: true,
      rating: 4.9,
      tags: ["Signature", "Royal Delight", "Large 12\""]
    },
    {
      id: "f_6",
      name: "Ghousia Crispy Broast",
      description: "Golden, intensely seasoned crisp fried chicken skin with juicy flesh, served with fries, garlic sauce, and dinner rolls.",
      price: 450,
      category: "Fried Chicken",
      image: "https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&q=80&w=800",
      isAvailable: true,
      rating: 4.6,
      tags: ["Crispy", "Garlic Mayo"]
    },
    {
      id: "f_7",
      name: "Spicy Honey Wings (8 Pcs)",
      description: "Plump wings fried to crunch, tossed in our sticky sweet honey chili glaze, and sprinkled with sesame.",
      price: 350,
      category: "Fried Chicken",
      image: "https://images.unsplash.com/photo-1608039829572-78524f79c4c7?auto=format&fit=crop&q=80&w=800",
      isAvailable: true,
      rating: 4.7,
      tags: ["Sweet & Spicy"]
    },
    {
      id: "f_8",
      name: "Cheesy Loaded Fries",
      description: "Double-cooked crispy fries topped with dynamic spiced chicken, warm melted cheddar, sweet chili, and spicy jalapenos.",
      price: 380,
      category: "Sides",
      image: "https://images.unsplash.com/photo-1576107232684-1279f390859f?auto=format&fit=crop&q=80&w=800",
      isAvailable: true,
      rating: 4.8,
      tags: ["Loaded", "Snack"]
    },
    {
      id: "f_9",
      name: "Classic Masala Fries",
      description: "Thin-cut premium potatoes deep fried and tossed in a local spicy, salty Chaat Masala and Ghousia herbs.",
      price: 190,
      category: "Sides",
      image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&q=80&w=800",
      isAvailable: true,
      rating: 4.5,
      tags: ["Spicy Spice"]
    },
    {
      id: "f_10",
      name: "Cold Drink (Can 250ml)",
      description: "Refreshing chilled canned beverage. Select Pepsi, Coke, 7up, or Dew during delivery.",
      price: 130,
      category: "Beverages",
      image: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&q=80&w=800",
      isAvailable: true,
      rating: 4.4,
      tags: ["Chilled"]
    }
  ] as FoodItem[],
  deals: [
    {
      id: "d_1",
      title: "Solo Crunch Deal",
      description: "1 Crunchy Zinger Burger + 1 Regular Fries portion + 1 Chilled soft drink can.",
      price: 650,
      discountPrice: 490,
      image: "https://images.unsplash.com/photo-1610614819513-58e34989848b?auto=format&fit=crop&q=80&w=800",
      isAvailable: true,
      items: ["f_2", "f_9", "f_10"]
    },
    {
      id: "d_2",
      title: "Ghousia Mega Feast",
      description: "1 Medium Chicken Tikka Pizza + 2 Pcs Crispy Fried Broast + 1.5 Liter chilled drink bundle.",
      price: 1750,
      discountPrice: 1390,
      image: "https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?auto=format&fit=crop&q=80&w=800",
      isAvailable: true,
      items: ["f_4", "f_6"]
    },
    {
      id: "d_3",
      title: "Double Trouble Burger",
      description: "2 Premium Ghousia Special Cheese Burgers + 1 Big Loaded Fries + 2 chilled soft drinks.",
      price: 1450,
      discountPrice: 999,
      image: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&q=80&w=800",
      isAvailable: true,
      items: ["f_1", "f_8", "f_10"]
    }
  ] as Deal[],
  reviews: [
    {
      id: "r_1",
      userName: "Nabeel Adnan",
      rating: 5,
      comment: "Ghousia Crown Crust Pizza is absolutely spectacular! The cheese rim is rich and the local spices hit the spot. Ordering via WhatsApp is super fast! Highly recommended.",
      createdAt: "2026-05-20T14:24:00.000Z"
    },
    {
      id: "r_2",
      userName: "Asma Khan",
      rating: 5,
      comment: "Their Zinger burger is so crunchy and juice is locked inside beautifully. Best spot in town for fast food. Pricing is also very nominal.",
      createdAt: "2026-05-22T08:12:00.000Z"
    },
    {
      id: "r_3",
      userName: "Zeeshan Ahmed",
      rating: 4,
      comment: "Loaded fries are massive. More than enough for two people. Full of cheese and juicy chicken chunks. Delivery was hot and prompt.",
      createdAt: "2026-05-23T19:40:00.000Z"
    }
  ] as Review[],
  contacts: [] as ContactMessage[],
  orders: [] as Order[]
};

export class DbStore {
  private static hasInit = false;
  private static useInMemory = false;
  private static inMemoryDb: typeof INITIAL_DATABASE | null = null;

  private static init() {
    if (DbStore.hasInit) return;
    DbStore.hasInit = true;

    const adminEmail = "newghousiafastfood@gmail.com";
    const adminPasswordPlain = "yaseen bhai123";
    const adminPasswordHash = bcrypt.hashSync(adminPasswordPlain, 10);
    INITIAL_DATABASE.users[0].passwordHash = adminPasswordHash;

    try {
      if (!fs.existsSync(DB_DIR)) {
        fs.mkdirSync(DB_DIR, { recursive: true });
      }

      if (!fs.existsSync(DB_FILE)) {
        fs.writeFileSync(DB_FILE, JSON.stringify(INITIAL_DATABASE, null, 2));
      } else {
        const content = fs.readFileSync(DB_FILE, "utf-8");
        const data = JSON.parse(content);
        let updated = false;

        // Strip previous admin if present
        const originalLength = data.users.length;
        data.users = data.users.filter((u: any) => u.email !== "admin@ghousia.com");
        if (data.users.length !== originalLength) {
          updated = true;
        }

        let existingAdmin = data.users.find((u: any) => u.id === "u_admin" || u.email === adminEmail);
        if (existingAdmin) {
          if (existingAdmin.email !== adminEmail || !bcrypt.compareSync(adminPasswordPlain, existingAdmin.passwordHash)) {
            existingAdmin.email = adminEmail;
            existingAdmin.passwordHash = adminPasswordHash;
            existingAdmin.role = "admin";
            updated = true;
          }
        } else {
          data.users.push({
            id: "u_admin",
            name: "Ghousia Admin",
            email: adminEmail,
            phone: "03432969639",
            role: "admin",
            passwordHash: adminPasswordHash,
            createdAt: new Date().toISOString()
          });
          updated = true;
        }

        if (updated) {
          fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
        }
      }
    } catch (e: any) {
      console.warn("Unable to read/write filesystem on the live host system (read-only environment?). Falling back to in-memory database store.", e.message);
      DbStore.useInMemory = true;
      DbStore.inMemoryDb = JSON.parse(JSON.stringify(INITIAL_DATABASE));
    }
  }

  private static readData(): typeof INITIAL_DATABASE {
    DbStore.init();
    if (DbStore.useInMemory && DbStore.inMemoryDb) {
      return DbStore.inMemoryDb;
    }
    try {
      const content = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(content);
    } catch (e) {
      console.warn("Error reading JSON database, using in-memory fallback", e);
      if (!DbStore.inMemoryDb) {
        DbStore.inMemoryDb = JSON.parse(JSON.stringify(INITIAL_DATABASE));
      }
      DbStore.useInMemory = true;
      return DbStore.inMemoryDb;
    }
  }

  private static writeData(data: typeof INITIAL_DATABASE) {
    DbStore.init();
    if (DbStore.useInMemory) {
      DbStore.inMemoryDb = data;
      return;
    }
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
    } catch (e: any) {
      console.warn("Failed to write to DB file, switching to in-memory fallback pattern", e.message);
      DbStore.useInMemory = true;
      DbStore.inMemoryDb = data;
    }
  }

  // Users Collection Operations
  public static getUsers() {
    return DbStore.readData().users;
  }

  public static getUserById(id: string) {
    return DbStore.getUsers().find((u) => u.id === id);
  }

  public static getUserByEmail(email: string) {
    return DbStore.getUsers().find((u) => u.email.toLowerCase() === email.toLowerCase());
  }

  public static addUser(user: Omit<User, "id" | "createdAt" | "role"> & { passwordHash: string }) {
    const data = DbStore.readData();
    const newUser: typeof INITIAL_DATABASE["users"][0] = {
      ...user,
      id: "u_" + Math.random().toString(36).substring(2, 9),
      role: "customer",
      createdAt: new Date().toISOString()
    };
    data.users.push(newUser);
    DbStore.writeData(data);
    return newUser;
  }

  public static deleteUser(id: string) {
    const data = DbStore.readData();
    data.users = data.users.filter((u) => u.id !== id);
    DbStore.writeData(data);
  }

  // Menu Collection Operations
  public static getMenu() {
    return DbStore.readData().menu;
  }

  public static getMenuItemById(id: string) {
    return DbStore.getMenu().find((item) => item.id === id);
  }

  public static addMenuItem(item: Omit<FoodItem, "id">) {
    const data = DbStore.readData();
    const newItem: FoodItem = {
      ...item,
      id: "f_" + Math.random().toString(36).substring(2, 9),
      isAvailable: true
    };
    data.menu.push(newItem);
    DbStore.writeData(data);
    return newItem;
  }

  public static updateMenuItem(id: string, item: Partial<FoodItem>) {
    const data = DbStore.readData();
    const index = data.menu.findIndex((m) => m.id === id);
    if (index !== -1) {
      data.menu[index] = { ...data.menu[index], ...item };
      DbStore.writeData(data);
      return data.menu[index];
    }
    return null;
  }

  public static deleteMenuItem(id: string) {
    const data = DbStore.readData();
    data.menu = data.menu.filter((m) => m.id !== id);
    DbStore.writeData(data);
  }

  // Special Deals Collection Operations
  public static getDeals() {
    return DbStore.readData().deals;
  }

  public static addDeal(deal: Omit<Deal, "id">) {
    const data = DbStore.readData();
    const newDeal: Deal = {
      ...deal,
      id: "d_" + Math.random().toString(36).substring(2, 9),
      isAvailable: true
    };
    data.deals.push(newDeal);
    DbStore.writeData(data);
    return newDeal;
  }

  public static updateDeal(id: string, deal: Partial<Deal>) {
    const data = DbStore.readData();
    const index = data.deals.findIndex((d) => d.id === id);
    if (index !== -1) {
      data.deals[index] = { ...data.deals[index], ...deal };
      DbStore.writeData(data);
      return data.deals[index];
    }
    return null;
  }

  public static deleteDeal(id: string) {
    const data = DbStore.readData();
    data.deals = data.deals.filter((d) => d.id !== id);
    DbStore.writeData(data);
  }

  // Reviews Collection Operations
  public static getReviews() {
    return DbStore.readData().reviews;
  }

  public static addReview(review: Omit<Review, "id" | "createdAt">) {
    const data = DbStore.readData();
    const newReview: Review = {
      ...review,
      id: "r_" + Math.random().toString(36).substring(2, 9),
      createdAt: new Date().toISOString()
    };
    data.reviews.unshift(newReview);
    DbStore.writeData(data);
    return newReview;
  }

  public static deleteReview(id: string) {
    const data = DbStore.readData();
    data.reviews = data.reviews.filter((r) => r.id !== id);
    DbStore.writeData(data);
  }

  // Contact Messages Collection Operations
  public static getContacts() {
    return DbStore.readData().contacts;
  }

  public static addContact(msg: Omit<ContactMessage, "id" | "createdAt" | "isRead">) {
    const data = DbStore.readData();
    const newMsg: ContactMessage = {
      ...msg,
      id: "c_" + Math.random().toString(36).substring(2, 9),
      createdAt: new Date().toISOString(),
      isRead: false
    };
    data.contacts.unshift(newMsg);
    DbStore.writeData(data);
    return newMsg;
  }

  public static markContactAsRead(id: string) {
    const data = DbStore.readData();
    const index = data.contacts.findIndex((c) => c.id === id);
    if (index !== -1) {
      data.contacts[index].isRead = true;
      DbStore.writeData(data);
      return data.contacts[index];
    }
    return null;
  }

  public static deleteContact(id: string) {
    const data = DbStore.readData();
    data.contacts = data.contacts.filter((c) => c.id !== id);
    DbStore.writeData(data);
  }

  // Orders Collection Operations
  public static getOrders() {
    return DbStore.readData().orders;
  }

  public static getOrderById(id: string) {
    return DbStore.getOrders().find((o) => o.id === id);
  }

  public static getOrdersByUserId(userId: string) {
    return DbStore.getOrders().filter((o) => o.userId === userId);
  }

  public static addOrder(order: Omit<Order, "id" | "createdAt" | "status">) {
    const data = DbStore.readData();
    const newOrder: Order = {
      ...order,
      id: "G-" + Math.floor(100000 + Math.random() * 900000).toString(),
      status: "pending",
      createdAt: new Date().toISOString()
    };
    data.orders.unshift(newOrder);
    DbStore.writeData(data);
    return newOrder;
  }

  public static updateOrderStatus(id: string, status: Order["status"]) {
    const data = DbStore.readData();
    const index = data.orders.findIndex((o) => o.id === id);
    if (index !== -1) {
      data.orders[index].status = status;
      DbStore.writeData(data);
      return data.orders[index];
    }
    return null;
  }

  public static deleteOrder(id: string) {
    const data = DbStore.readData();
    data.orders = data.orders.filter((o) => o.id !== id);
    DbStore.writeData(data);
  }
}
