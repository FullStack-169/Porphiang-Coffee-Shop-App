import { Navigate, Route, Routes } from 'react-router-dom'
import MainPage from './pages/MainPage'
import OrderList from './pages/OrderList'
import ProductManagement from './pages/ProductManagement'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<MainPage />} />
      <Route path="/orderlist" element={<OrderList />} />
      <Route path="/products" element={<ProductManagement />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
