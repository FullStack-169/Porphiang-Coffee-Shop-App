import { useCallback, useEffect, useState } from 'react'
import {
  Box,
  Button,
  Container,
  TextField,
  Typography,
} from '@mui/material'
import CoffeeCard from './components/CoffeeCard';
import Filter from './components/filter';
import heroImage from './assets/hero.jpeg'
import type { Order, Product } from './types';
import NumberSpinner from './components/NumberSpinner';

const classifiers: Record<string, string> = {
  "beverage": "แก้ว",
  "bakery": "ชิ้น"
}

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [categoriesFilter, setCategoriesFilter] = useState<string[]>(["beverage", "bakery"])
  const [isLoading, setIsLoading] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);

  const findProductInCart = (product: Product, ordersArg: Order[] | undefined = undefined) => (ordersArg ? ordersArg : orders).find((order) => order.product.id === product.id);

  const mapClassifier = (category: string) => {
    return classifiers[category] ?? category;
  }

  const handleAddCart = (product: Product, quantity: number) => {
    setOrders((currentOrders) => {
      const existingOrder = findProductInCart(product, currentOrders);

      if (existingOrder) {
        return currentOrders.map((order) =>
          order.product.id === product.id
            ? { ...order, quantity: quantity }
            : order
        );
      }

      return [...currentOrders, { product, quantity }];
    });
  }

  const handleRemoveCart = (product: Product) => {
    setOrders((currentOrders) => {
      return currentOrders.filter((order) => order.product.id !== product.id);
    });
  }

  const fetchProducts = useCallback(async (searchText: string) => {
    setIsLoading(true);
    try {
      const query = new URLSearchParams({ search: searchText });
      if (categoriesFilter.length > 0) {
        query.set("filterCategory", categoriesFilter.join(","));
      }
      const response = await fetch(`/api/products?${query}`);
      if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
      const json: { data: Product[] } = await response.json();
      setProducts(json.data);
      setIsLoading(false);
    } catch (error) {
      console.error("Failed to fetch products:", error);
      setIsLoading(false);
    }
  }, [categoriesFilter]);

  useEffect(() => {
    fetchProducts(search);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoriesFilter]);

  return (
    <>
      <Box
        component="img"
        src={heroImage}
        alt="Luck Rooster Coffee"
        sx={{ width: '100%', display: 'block', maxHeight: 520, objectFit: 'cover' }}
      />

      <Box component="main">
        <Container component="section" id="coffees" aria-labelledby="coffees-heading" sx={{ py: 4 }}>
          <Typography id="coffees-heading" component="h1" variant="h4" align="center" sx={{ mb: 3 }}>
            เมนูกาแฟ
          </Typography>
          <Filter value={search} setValue={(setSearch)} handleConfirm={() => fetchProducts(search)} formats={categoriesFilter} handleFormat={setCategoriesFilter} />
          {isLoading ? <Typography align="center">กำลังค้นหา</Typography>
            : products.length > 0 ?
              <Box sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: 2,
                '@media (min-width: 768px)': { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' },
                '@media (min-width: 1024px)': { gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' },
              }}>
                {
                  products.map((product) => (
                    <CoffeeCard
                      key={product.id}
                      product={product}
                      handleAddCart={handleAddCart}
                      handleRemoveCart={handleRemoveCart}
                      isInCart={findProductInCart(product) !== undefined}
                    />
                  ))
                }
              </Box>
              : (<Typography align="center">ไม่พบรายการสินค้า</Typography>)
          }
        </Container>

        <Container component="section" id="order" aria-labelledby="order-heading" sx={{ maxWidth: 620, pb: 6 }}>
          <Typography id="order-heading" component="h2" variant="h5" sx={{ mb: 2 }}>
            การสั่งซื้อ
          </Typography>
          <Container sx={{ display: 'flex', flexDirection: 'column'}}>
            {
              orders.map((order) => (
                <Typography key={order.product.id}>{order.product.thaiName}: {order.quantity} {mapClassifier(order.product.category)}</Typography>
              ))
            }
          </Container>
          <Box component="form" onSubmit={(event) => event.preventDefault()} sx={{ display: 'grid', gap: 2, mt: 2.6 }}>
            <TextField id="customer-name" name="customerName" label="ชื่อลูกค้า" fullWidth />
            <Button type="submit" variant="contained" size="large">บันทึก</Button>
          </Box>
        </Container>
      </Box>

    </>
  )
}