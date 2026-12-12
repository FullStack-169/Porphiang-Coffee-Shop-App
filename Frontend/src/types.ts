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
