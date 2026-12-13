import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AppBar, Box, Container, CssBaseline, Link, ThemeProvider, Toolbar, createTheme } from '@mui/material'
import { BrowserRouter, Link as RouterLink } from 'react-router-dom'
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
            <Container
              maxWidth="lg"
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                alignItems: 'center',
                justifyContent: "space-between",
              }}
            >
              <Link component={RouterLink} to="/">
                <Box component="img" src={logoImage} alt="KaiNamChok Coffee" sx={{ height: 70}}/>
              </Link>
              <Box
                component="nav"
                sx={{
                  pb: { xs:1 , sm: 0 },
                  width: '100%',
                  display: 'flex',
                  justifyContent: { xs: 'space-between', sm: 'flex-end' },
                  gap: 2,
                  borderColor: 'divider',
                }}
              >
                <Link component={RouterLink} to="/" underline="hover" color="inherit">รายการกาแฟ</Link>
                <Link component={RouterLink} to="/orderlist" underline="hover" color="inherit">รายการสั่งซื้อ</Link>
                <Link component={RouterLink} to="/products" underline="hover" color="inherit">จัดการสินค้า</Link>
              </Box>
            </Container>
          </Toolbar>
        </AppBar>
        <App />
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
)
