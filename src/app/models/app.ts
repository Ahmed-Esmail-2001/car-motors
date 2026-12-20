export interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  phone: string;
  role: 'admin' | 'customer';
}

export interface CartItem {
  carId: string;
  name: string;
  price: number;
  imgUrl: string;
  quantity: number;
  stock: number;
}

export interface ShippingAddress {
  city: string;
  phone: string;
  details: string;
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  total: number;
  shipping: ShippingAddress;
  createdAt: string;
  status: 'confirmed';
}

export interface AuthResponse {
  token: string;
  user: Omit<User, 'password'>;
}
