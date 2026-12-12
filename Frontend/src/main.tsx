import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AppBar, Box, Container, CssBaseline, Link, ThemeProvider, Toolbar, createTheme } from '@mui/material'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import logoImage from './assets/horizontallogo.svg'

const theme = createTheme({
  palette: {
    primary: { main: '#5a3a2a' },
    secondary: { main: '#a0593b' },
    background: { default: '#e5d2bd', paper: '#fffaf4' },
  },
  typography: {
    fontFamily: '"Noto Sans Thai Looped", sans-serif',
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AppBar position="sticky" color="inherit" elevation={1}>
          <Toolbar disableGutters>
            <Container maxWidth="lg" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Link href="/">
                <Box component="img" src={logoImage} alt="Porphiang Coffee" sx={{ height: 70 }} />
              </Link>
              <Box component="nav" aria-label="เมนูหลัก" sx={{ display: 'flex', gap: 2 }}>
                <Link href="/" underline="hover" color="inherit">รายการกาแฟ</Link>
                <Link href="/orderlist" underline="hover" color="inherit">รายการสั่งซื้อ</Link>
                <Link href="/products" underline="hover" color="inherit">จัดการสินค้า</Link>
              </Box>
            </Container>
          </Toolbar>
        </AppBar>
        <App />
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
)
