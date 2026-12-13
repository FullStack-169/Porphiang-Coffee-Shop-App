import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Box,
  Button,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  TextField,
  Typography,
} from '@mui/material'
import type { SelectChangeEvent } from '@mui/material'
import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlineOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import type { Product } from '../types'
import LoadingOverlay from '../components/LoadingOverlay'
import FeedbackSnackbar from '../components/FeedbackSnackbar'
import type { SnackbarMessage } from '../components/FeedbackSnackbar'

interface ProductFormValues {
  name: string
  thaiName: string
  description: string
  category: Product['category']
  price: string
}

const emptyForm: ProductFormValues = {
  name: '',
  thaiName: '',
  description: '',
  category: 'beverage',
  price: '',
}

const categoryLabels: Record<string, string> = {
  beverage: 'เครื่องดื่ม',
  bakery: 'เบเกอรี่',
}

const formatPrice = (price: number) => `฿${price.toLocaleString('th-TH')}`

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init)
  if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`)
  return response.json() as Promise<T>
}

export default function ProductManagement() {
  const [products, setProducts] = useState<Product[]>([])
  const [searchText, setSearchText] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [formValues, setFormValues] = useState<ProductFormValues>(emptyForm)
  const [productToDelete, setProductToDelete] = useState<Product | null>(null)
  const [message, setMessage] = useState<SnackbarMessage | null>(null)
  const activeRequest = useRef<AbortController | null>(null)

  const loadProducts = useCallback(async (search = '') => {
    activeRequest.current?.abort()
    const controller = new AbortController()
    activeRequest.current = controller
    setIsLoading(true)
    setLoadError(false)
    try {
      const query = new URLSearchParams({ limit: '100', search })
      const result = await fetchJson<{ data: Product[] }>(`/api/products?${query}`, { signal: controller.signal })
      if (controller.signal.aborted) return
      setProducts(result.data)
    } catch (error) {
      if (controller.signal.aborted) return
      console.error('Failed to load products:', error)
      setProducts([])
      setLoadError(true)
      setMessage({ severity: 'error', text: 'ไม่สามารถโหลดสินค้าได้ กรุณาลองอีกครั้ง' })
    } finally {
      if (!controller.signal.aborted) setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react/set-state-in-effect
    void loadProducts()
    return () => activeRequest.current?.abort()
  }, [loadProducts])

  const openCreateDialog = () => {
    setEditingProduct(null)
    setFormValues(emptyForm)
    setDialogOpen(true)
  }

  const openEditDialog = (product: Product) => {
    setEditingProduct(product)
    setFormValues({
      name: product.name,
      thaiName: product.thaiName,
      description: product.description,
      category: product.category,
      price: String(product.price),
    })
    setDialogOpen(true)
  }

  const updateFormValue = <K extends keyof ProductFormValues>(
    key: K,
    value: ProductFormValues[K],
  ) => {
    setFormValues((current) => ({ ...current, [key]: value }))
  }

  const handleCategoryChange = (event: SelectChangeEvent<Product['category']>) => {
    updateFormValue('category', event.target.value)
  }

  const handleSaveProduct = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const price = Number(formValues.price)
    if (!Number.isFinite(price) || price < 0) {
      setMessage({ severity: 'error', text: 'กรุณากรอกราคาที่ถูกต้อง' })
      return
    }
    setIsSaving(true)

    const body = {
      ...formValues,
      name: formValues.name.trim(),
      thaiName: formValues.thaiName.trim(),
      description: formValues.description.trim(),
      price,
    }

    try {
      const url = editingProduct
        ? `/api/products/${encodeURIComponent(editingProduct.name)}`
        : '/api/products' 
      const productResult = await fetchJson<{ data: Product }>(url, {
        method: editingProduct ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (editingProduct) {
        setProducts((current) =>
          current.map((product) => product.id === editingProduct.id ? productResult.data : product),
        )
        setMessage({ severity: 'success', text: 'แก้ไขสินค้าเรียบร้อยแล้ว' })
      } else {
        setProducts((current) => [...current, productResult.data])
        setMessage({ severity: 'success', text: 'เพิ่มสินค้าเรียบร้อยแล้ว' })
      }

      setDialogOpen(false)
    } catch (error) {
      console.error('Failed to save product:', error)
      setMessage({ severity: 'error', text: 'ไม่สามารถบันทึกสินค้าได้ กรุณาตรวจสอบข้อมูลแล้วลองอีกครั้ง' })
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteProduct = async () => {
    if (!productToDelete) return
    setIsDeleting(true)
    try {
      const response = await fetch(`/api/products/${encodeURIComponent(productToDelete.name)}`, {
        method: 'DELETE',
      })
      if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`)

      setProducts((current) => current.filter((product) => product.id !== productToDelete.id))
      setMessage({ severity: 'success', text: 'ลบสินค้าเรียบร้อยแล้ว' })
      setProductToDelete(null)
    } catch (error) {
      console.error('Failed to delete product:', error)
      setMessage({ severity: 'error', text: 'ไม่สามารถลบสินค้าได้ กรุณาลองอีกครั้ง' })
    } finally {
      setIsDeleting(false)
    }
  }

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void loadProducts(searchText.trim())
  }

  return (
    <Box component="main" sx={{ py: { xs: 3, sm: 5 } }}>
      <Container maxWidth="lg">
        <Box sx={{ mb: 3 }}>
          <Typography component="h1" variant="h4" align="center" sx={{ mb: 3, fontWeight: 700 }}>
            จัดการสินค้า
          </Typography>
          <Box
            component="form"
            onSubmit={handleSearch}
            sx={{display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1.5}}
          >
            <TextField
              size="small"
              label="ค้นหาสินค้า"
              variant="filled"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              fullWidth
            />
            <Button type="submit" variant="contained" disabled={isLoading} sx={{ minWidth: { sm: 140 } }}>
              ค้นหา
            </Button>
            <Button
              variant="outlined"
              startIcon={<AddOutlinedIcon />}
              onClick={openCreateDialog}
              sx={{ minWidth: { sm: 160 } }}
            >
              เพิ่มสินค้า
            </Button>
          </Box>
        </Box>

        {isLoading ? (
          <LoadingOverlay text="กำลังโหลดสินค้า..." />
        ) : loadError ? (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography color="text.secondary">โหลดสินค้าไม่สำเร็จ</Typography>
            <Button onClick={() => void loadProducts(searchText.trim())} sx={{ mt: 1 }}>
              ลองอีกครั้ง
            </Button>
          </Box>
        ) : products.length === 0 ? (
          <Paper variant="outlined" sx={{ p: 4, textAlign: 'center', borderRadius: 3 }}>
            <Typography color="text.secondary">ไม่พบสินค้า</Typography>
          </Paper>
        ) : (
          <Box sx={{ display: 'grid', gap: 1.5 }}>
            {products.map((product) => (
              <Paper
                key={product.id}
                component="article"
                variant="outlined"
                sx={{ p: { xs: 2, sm: 2.5 }, borderRadius: 2 }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    justifyContent: 'space-between',
                    gap: 2,
                    flexDirection: { xs: 'column', sm: 'row' },
                  }}
                >
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 0.5 }}>
                      <Typography component="h2" variant="h6" sx={{ fontWeight: 700 }}>
                        {product.thaiName}
                      </Typography>
                      <Chip label={categoryLabels[product.category] ?? product.category} size="small" />
                    </Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                      {product.name} · {product.description}
                    </Typography>
                    <Typography sx={{ fontWeight: 700 }}>{formatPrice(product.price)}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1, width: { xs: '100%', sm: 'auto' } }}>
                    <Button
                      variant="outlined"
                      startIcon={<EditOutlinedIcon />}
                      onClick={() => openEditDialog(product)}
                      sx={{ flex: { xs: 1, sm: 'none' } }}
                    >
                      แก้ไข
                    </Button>
                    <Button
                      variant="outlined"
                      color="error"
                      startIcon={<DeleteOutlineIcon />}
                      onClick={() => setProductToDelete(product)}
                      sx={{ flex: { xs: 1, sm: 'none' } }}
                    >
                      ลบ
                    </Button>
                  </Box>
                </Box>
              </Paper>
            ))}
          </Box>
        )}
      </Container>

      <Dialog
        open={dialogOpen}
        onClose={() => !isSaving && setDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <Box component="form" onSubmit={handleSaveProduct}>
          <DialogTitle>{editingProduct ? 'แก้ไขสินค้า' : 'เพิ่มสินค้าใหม่'}</DialogTitle>
          <DialogContent sx={{ display: 'grid', gap: 2, pt: '8px !important' }}>
            <TextField
              label="ชื่อสินค้า (ภาษาอังกฤษ)"
              value={formValues.name}
              onChange={(event) => updateFormValue('name', event.target.value)}
              required
              fullWidth
            />
            <TextField
              label="ชื่อสินค้า (ภาษาไทย)"
              value={formValues.thaiName}
              onChange={(event) => updateFormValue('thaiName', event.target.value)}
              required
              fullWidth
            />
            <TextField
              label="รายละเอียด"
              value={formValues.description}
              onChange={(event) => updateFormValue('description', event.target.value)}
              required
              multiline
              minRows={2}
              fullWidth
            />
            <FormControl fullWidth required>
              <InputLabel id="product-category-label">ประเภทสินค้า</InputLabel>
              <Select
                labelId="product-category-label"
                label="ประเภทสินค้า"
                value={formValues.category}
                onChange={handleCategoryChange}
              >
                <MenuItem value="beverage">เครื่องดื่ม</MenuItem>
                <MenuItem value="bakery">เบเกอรี่</MenuItem>
              </Select>
            </FormControl>
            <TextField
              label="ราคา"
              type="number"
              value={formValues.price}
              onChange={(event) => updateFormValue('price', event.target.value)}
              slotProps={{ htmlInput: { min: 0, step: 'any' } }}
              required
              fullWidth
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setDialogOpen(false)} disabled={isSaving}>
              ยกเลิก
            </Button>
            <Button type="submit" variant="contained" disabled={isSaving}>
              {isSaving ? 'กำลังบันทึก...' : 'บันทึก'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog
        open={productToDelete !== null}
        onClose={() => !isDeleting && setProductToDelete(null)}
      >
        <DialogTitle>ยืนยันการลบสินค้า</DialogTitle>
        <DialogContent>
          <DialogContentText>
            ต้องการลบสินค้า “{productToDelete?.thaiName}” ใช่หรือไม่? การดำเนินการนี้ไม่สามารถย้อนกลับได้
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setProductToDelete(null)} disabled={isDeleting}>
            ยกเลิก
          </Button>
          <Button onClick={() => void handleDeleteProduct()} color="error" variant="contained" disabled={isDeleting}>
            {isDeleting ? 'กำลังลบ...' : 'ลบสินค้า'}
          </Button>
        </DialogActions>
      </Dialog>

      <FeedbackSnackbar message={message} onClose={() => setMessage(null)} />
    </Box>
  )
}
