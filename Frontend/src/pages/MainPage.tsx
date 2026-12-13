import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Box,
  Button,
  Container,
  IconButton,
  Paper,
  TextField,
  Typography,
} from '@mui/material'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlineOutlined'
import CoffeeCard from '../components/CoffeeCard';
import Filter from '../components/Filter';
import heroImage from '../assets/hero.jpeg'
import type { Order, Product } from '../types';
import NumberSpinner from '../components/NumberSpinner';
import LoadingOverlay from '../components/LoadingOverlay';
import FeedbackSnackbar from '../components/FeedbackSnackbar';

const classifiers: Record<string, string> = {
  "beverage": "แก้ว",
  "bakery": "ชิ้น"
}

const formatPrice = (amount: number) => `฿${amount.toLocaleString('th-TH')}`;

interface CheckoutFormProps {
  disabled: boolean;
  isSubmitting: boolean;
  onSubmitOrder: (customerName: string) => Promise<boolean>;
}

function CheckoutForm({ disabled, isSubmitting, onSubmitOrder }: CheckoutFormProps) {
  const [customerName, setCustomerName] = useState("");

  const handleSubmit = async (event: { preventDefault: () => void; }) => {
    event.preventDefault();
    if (await onSubmitOrder(customerName.trim())) {
      setCustomerName("");
    }
  }

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ display: 'grid', gap: 2, mt: 2.5 }}>
      <TextField
        id="customer-name"
        name="customerName"
        label="ชื่อลูกค้า"
        value={customerName}
        variant="filled"
        onChange={(event) => setCustomerName(event.target.value)}
        required
        fullWidth
        disabled={isSubmitting}
      />
      <Button
        type="submit"
        variant="contained"
        size="large"
        disabled={disabled || isSubmitting || customerName.trim() === ''}
      >
        {isSubmitting ? 'กำลังส่งคำสั่งซื้อ...' : 'ยืนยันคำสั่งซื้อ'}
      </Button>
    </Box>
  );
}

export default function MainPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [categoriesFilter, setCategoriesFilter] = useState<string[]>(["beverage", "bakery"])
  const [isLoading, setIsLoading] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutMessage, setCheckoutMessage] = useState<{
    severity: 'success' | 'error';
    text: string;
  } | null>(null);
  const activeRequest = useRef<AbortController | null>(null);
  const searchRef = useRef("");

  const findProductInCart = (product: Product, ordersArg: Order[] | undefined = undefined) => (ordersArg ? ordersArg : orders).find((order) => order.product.id === product.id);

  const mapClassifier = (category: string) => {
    return classifiers[category] ?? category;
  }

  const handleAddCart = (product: Product, quantity: number) => {
    setCheckoutMessage(null);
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
    setCheckoutMessage(null);
    setOrders((currentOrders) => {
      return currentOrders.filter((order) => order.product.id !== product.id);
    });
  }

  const handleSubmitOrder = async (customerName: string): Promise<boolean> => {
    if (orders.length === 0 || customerName === "") {
      setCheckoutMessage({ severity: 'error', text: 'กรุณาเลือกสินค้าก่อนยืนยันคำสั่งซื้อ' });
      return false;
    }

    setIsSubmitting(true);
    setCheckoutMessage(null);
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          orders: orders.map(({ product, quantity }) => ({
            product: product.id,
            quantity,
          })),
        }),
      });
      if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);

      setOrders([]);
      setCheckoutMessage({ severity: 'success', text: 'ยืนยันคำสั่งซื้อเรียบร้อยแล้ว' });
      return true;
    } catch (error) {
      console.error("Failed to submit order:", error);
      setCheckoutMessage({ severity: 'error', text: 'ไม่สามารถยืนยันคำสั่งซื้อได้ กรุณาลองอีกครั้ง' });
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }

  const fetchProducts = useCallback(async (searchText: string) => {
    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;
    setIsLoading(true);
    setCheckoutMessage(null);
    try {
      const query = new URLSearchParams({ search: searchText });
      if (categoriesFilter.length > 0) {
        query.set("filterCategory", categoriesFilter.join(","));
      }
      const response = await fetch(`/api/products?${query}`, { signal: controller.signal });
      if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
      const json: { data: Product[] } = await response.json();
      if (controller.signal.aborted) return;
      setProducts(json.data);
      
    } catch (error) {
      if (controller.signal.aborted) return;
      setProducts([]);
      setCheckoutMessage({ severity: 'error', text: 'ไม่สามารถค้นหาได้ โปรดลองอีกครั้ง' });
      console.error("Failed to fetch products:", error);
    } finally {
      if (!controller.signal.aborted) setIsLoading(false);
    }
  }, [categoriesFilter]);

  useEffect(() => {
    void fetchProducts(searchRef.current);
  }, [categoriesFilter, fetchProducts]);

  useEffect(() => () => activeRequest.current?.abort(), []);

  return (
    <>
      <Box
        component="img"
        src={heroImage}
        alt="Luck Rooster Coffee"
        sx={{ width: '100%', display: 'block', maxHeight: 520, objectFit: 'cover' }}
      />

      <Box component="main" sx={{ py: { xs: 3, sm: 5 }, minHeight: 'calc(100vh - 70px)' }}>
        <Container component="section" id="coffees"> 
          <Typography id="coffees-heading" component="h1" variant="h4" align="center" sx={{ mb: 3, fontWeight: 700 }}>
            เมนูกาแฟ
          </Typography>
          <Filter
            value={search}
            handleConfirm={(searchText) => {
              searchRef.current = searchText;
              setSearch(searchText);
              fetchProducts(searchText);
            }}
            formats={categoriesFilter}
            handleFormat={setCategoriesFilter}
          />
          {isLoading ? 
          <LoadingOverlay text="กำลังโหลดรายการสินค้า..."/>
            : products.length > 0 ?
              <Box sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: 'repeat(1, minmax(0, 1fr))',
                  sm: 'repeat(2, minmax(0, 1fr))',
                  md: 'repeat(3, minmax(0, 1fr))',
                  lg: 'repeat(4, minmax(0, 1fr))',
                },
                gap: 2.5,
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

        <Container component="section" id="order" sx={{ pb: 6 }}>
          <Typography id="order-heading" component="h2" variant="h4" align="center" sx={{ mt: 3, mb: 2 }}>
            การสั่งซื้อ
          </Typography>
          <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3 }}>
            {orders.length === 0 ? (
              <Typography color="text.secondary" align='center'>ยังไม่มีสินค้าในตะกร้า</Typography>
            ) : (
              <>
                <Box sx={{ display: 'grid', gap: 1.5 }}>
                  {orders.map((order) => (
                    <Paper
                      key={order.product.id}
                      component="article"
                      variant="outlined"
                      sx={{ p: 1.5, borderRadius: 2 }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                        <Box sx={{ flex: '1 1 180px', minWidth: 0 }}>
                          <Typography sx={{ fontWeight: 700 }}>{order.product.thaiName}</Typography>
                          <Typography variant="body2" color="text.secondary">
                            {formatPrice(order.product.price)} / {mapClassifier(order.product.category)}
                          </Typography>
                        </Box>
                        <NumberSpinner
                          label="จำนวน"
                          size="small"
                          value={order.quantity}
                          min={1}
                          max={100}
                          onValueChange={(value) => handleAddCart(order.product, value ?? 1)}
                        />
                        <Typography sx={{ minWidth: 88, textAlign: 'right', fontWeight: 700 }}>
                          {formatPrice(order.product.price * order.quantity)}
                        </Typography>
                        <IconButton
                          color="error"
                          onClick={() => handleRemoveCart(order.product)}
                          size="large"
                        >
                          <DeleteOutlineIcon fontSize='medium' />
                        </IconButton>
                      </Box>
                    </Paper>
                  ))}
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: 1, borderColor: 'divider', mt: 2, pt: 2 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>ยอดรวมทั้งหมด</Typography>
                  <Typography variant="h5" sx={{ fontWeight: 700 }}>
                    {formatPrice(orders.reduce((total, order) => total + order.product.price * order.quantity, 0))}
                  </Typography>
                </Box>
              </>
            )}

            <CheckoutForm
              disabled={orders.length === 0}
              isSubmitting={isSubmitting}
              onSubmitOrder={handleSubmitOrder}
            />
          </Paper>

        </Container>
      </Box>

      <FeedbackSnackbar message={checkoutMessage} onClose={() => setCheckoutMessage(null)} />

    </>
  )
}