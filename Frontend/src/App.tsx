import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { Box, CircularProgress } from '@mui/material'

const MainPage = lazy(() => import('./pages/MainPage'))
const OrderList = lazy(() => import('./pages/OrderList'))
const ProductManagement = lazy(() => import('./pages/ProductManagement'))

export default function App() {
  return (
    // 50vh = 50% Viewport Height
    <Suspense fallback={<Box sx={{ minHeight: '50vh', display: 'grid', placeItems: 'center' }}><CircularProgress /></Box>}>
      <Routes>
        <Route path="/" element={<MainPage />} />
        <Route path="/orderlist" element={<OrderList />} />
        <Route path="/products" element={<ProductManagement />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}
