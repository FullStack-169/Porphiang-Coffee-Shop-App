export interface Product {
  id: string,
  name: string,
  thaiName: string,
  description: string,
  category: string,
  price: number
}

export interface Order {
  product: Product,
  quantity: number
}

export interface OrderListSummary {
  id: string,
  customerName: string,
  createdAt: string
}

export interface OrderItem {
  id: string,
  orderList: string,
  product: Product,
  price: number,
  quantity: number
}

export interface OrderListDetail extends OrderListSummary {
  orders: OrderItem[]
}
