export interface FoodItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: "Burgers" | "Pizzas" | "Fried Chicken" | "Sides" | "Beverages" | "Deals";
  image: string;
  isAvailable: boolean;
  rating?: number;
  tags?: string[];
}

export interface Deal {
  id: string;
  title: string;
  description: string;
  price: number;
  discountPrice: number;
  image: string;
  isAvailable: boolean;
  items: string[]; // List of items included in the deal
}

export interface Review {
  id: string;
  userName: string;
  rating: number; // 1 to 5
  comment: string;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  createdAt: string;
  isRead: boolean;
}

export interface CartItem {
  foodItem: FoodItem;
  quantity: number;
  selectedDealId?: string;
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  userId?: string;
  customerName: string;
  phone: string;
  address: string;
  deliveryType: "delivery" | "pickup";
  paymentMethod: "cod" | "online";
  items: OrderItem[];
  subtotal: number;
  deliveryCharges: number;
  total: number;
  status: "pending" | "confirmed" | "preparing" | "on_the_way" | "delivered" | "cancelled";
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "admin" | "customer";
  createdAt: string;
}
