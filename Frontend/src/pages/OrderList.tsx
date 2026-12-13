
import { useCallback, useEffect, useRef, useState } from 'react'
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Box,
    Button,
    Chip,
    CircularProgress,
    Container,
    Divider,
    Paper,
    TextField,
    Typography,
} from '@mui/material'
import ExpandMoreOutlinedIcon from '@mui/icons-material/ExpandMoreOutlined'
import type { OrderListDetail, OrderListSummary } from '../types'
import LoadingOverlay from '../components/LoadingOverlay'
import FeedbackSnackbar from '../components/FeedbackSnackbar'

const formatPrice = (amount: number) => `฿${amount.toLocaleString('th-TH')}`

const formatCreatedDate = (created: string) => {
    const date = new Date(created)
    if (Number.isNaN(date.getTime())) return '-'

    return new Intl.DateTimeFormat('th-TH', {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(date)
}

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
    const response = await fetch(url, { signal })
    if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`)
    return response.json() as Promise<T>
}

export default function OrderList() {
    const [orderSummaries, setOrderSummaries] = useState<OrderListSummary[]>([])
    const [orderDetails, setOrderDetails] = useState<Record<string, OrderListDetail>>({})
    const [loadingDetails, setLoadingDetails] = useState<Record<string, boolean>>({})
    const [detailErrors, setDetailErrors] = useState<Record<string, boolean>>({})
    const [isLoading, setIsLoading] = useState(true)
    const [loadError, setLoadError] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [searchText, setSearchText] = useState('')
    const activeRequest = useRef<AbortController | null>(null)
    const detailRequests = useRef(new Map<string, AbortController>())

    const fetchOrders = useCallback(async (search = '') => {
        activeRequest.current?.abort()
        detailRequests.current.forEach((controller) => controller.abort())
        detailRequests.current.clear()
        const controller = new AbortController()
        activeRequest.current = controller
        setIsLoading(true)
        setLoadError(false)
        setError(null)

        try {
            const query = new URLSearchParams({ limit: '100', search })
            const response = await fetchJson<{ data: OrderListSummary[] }>(`/api/orders?${query}`, controller.signal)
            setOrderSummaries(response.data)
            setOrderDetails({})
        } catch (fetchError) {
            if (controller.signal.aborted) return
            console.error('Failed to fetch orders:', fetchError)
            setOrderSummaries([])
            setLoadError(true)
            setError('ไม่สามารถโหลดรายการสั่งซื้อได้ กรุณาลองอีกครั้ง')
        } finally {
            if (!controller.signal.aborted) setIsLoading(false)
        }
    }, [])

    useEffect(() => {
        // eslint-disable-next-line react/set-state-in-effect
        void fetchOrders()
        const activeRequestOnMount = activeRequest
        const detailRequestsOnMount = detailRequests
        return () => {
            activeRequestOnMount.current?.abort()
            detailRequestsOnMount.current.forEach((controller) => controller.abort())
        }
    }, [fetchOrders])

    const loadOrderDetails = useCallback(async (orderId: string) => {
        if (orderDetails[orderId] || loadingDetails[orderId]) return

        const controller = new AbortController()
        detailRequests.current.set(orderId, controller)
        setLoadingDetails((current) => ({ ...current, [orderId]: true }))
        setDetailErrors((current) => ({ ...current, [orderId]: false }))

        try {
            const response = await fetchJson<{ data: OrderListDetail }>(`/api/orders/${encodeURIComponent(orderId)}`, controller.signal)
            setOrderDetails((current) => ({ ...current, [orderId]: response.data }))
        } catch (fetchError) {
            if (controller.signal.aborted) return
            console.error(`Failed to fetch order ${orderId}:`, fetchError)
            setDetailErrors((current) => ({ ...current, [orderId]: true }))
        } finally {
            detailRequests.current.delete(orderId)
            setLoadingDetails((current) => ({ ...current, [orderId]: false }))
        }
    }, [orderDetails, loadingDetails])

    const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        void fetchOrders(searchText.trim())
    }

    return (
        <Box component="main" sx={{ py: { xs: 3, sm: 5 }}}>
            <Container maxWidth="lg">
                <Box sx={{ mb: 3 }}>
                    <Typography component="h1" variant="h4" align="center" sx={{ fontWeight: 700, mx: 'auto', mb: 3 }}>
                        รายการสั่งซื้อ
                    </Typography>

                    <Box
                        component="form"
                        onSubmit={handleSearch}
                        sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1.5 }}
                    >
                        <TextField
                            size="small"
                            label="ค้นหาชื่อลูกค้า"
                            variant='filled'
                            value={searchText}
                            onChange={(event) => setSearchText(event.target.value)}
                            fullWidth
                        />
                        <Button type="submit" variant="contained" disabled={isLoading} sx={{ minWidth: { sm: 140 } }}>
                            ค้นหา
                        </Button>
                    </Box>
                </Box>

                {isLoading ? (
                    <LoadingOverlay text="กำลังโหลดรายการสั่งซื้อ..." />
                ) : loadError ? (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                        <Typography color="text.secondary">โหลดรายการสั่งซื้อไม่สำเร็จ</Typography>
                        <Button onClick={() => void fetchOrders(searchText.trim())} sx={{ mt: 1 }}>
                            ลองอีกครั้ง
                        </Button>
                    </Box>
                ) : orderSummaries.length === 0 ? (
                    <Paper variant="outlined" sx={{ p: 4, textAlign: 'center', borderRadius: 3 }}>
                        <Typography color="text.secondary">ไม่พบรายการสั่งซื้อ</Typography>
                    </Paper>
                ) : (
                    <Box sx={{ display: 'grid', gap: 2 }}>
                        {orderSummaries.map((summary) => {
                            const orderList = orderDetails[summary.id]
                            const total = orderList?.orders.reduce(
                                (sum, item) => sum + item.price * item.quantity,
                                0,
                            ) ?? 0

                            return (
                                <Accordion
                                    key={summary.id}
                                    disableGutters
                                    onChange={(_, expanded) => expanded && void loadOrderDetails(summary.id)}
                                    sx={{
                                        borderRadius: 2,
                                        '&:first-of-type, &:last-of-type': {
                                            borderRadius: 2,
                                        },
                                        '&::before': { display: 'none' },
                                    }}
                                >
                                    <AccordionSummary
                                        expandIcon={<ExpandMoreOutlinedIcon />}
                                        id={`order-${summary.id}-header`}
                                        sx={{ px: { xs: 2, sm: 3 } }}
                                    >
                                        <Box sx={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
                                            <Box>
                                                <Typography component="h2" variant="h6" sx={{ fontWeight: 700 }}>
                                                    {summary.customerName}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                                                    สั่งซื้อเมื่อ {formatCreatedDate(summary.createdAt)}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    รหัสคำสั่งซื้อ {summary.id}
                                                </Typography>
                                            </Box>
                                            {orderList && (
                                                <Chip label={`${orderList.orders.length} รายการ`} color="primary" variant="outlined" sx={{ mt: { xs: 1, sm: 0 }, mr: { xs: 0, sm: 2 } }} />
                                            )}
                                        </Box>
                                    </AccordionSummary>

                                    <AccordionDetails sx={{ p: 0 }}>
                                        <Divider />
                                        {loadingDetails[summary.id] ? (
                                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5, py: 4 }}>
                                                <CircularProgress size={24} />
                                                <Typography color="text.secondary">กำลังโหลดรายละเอียด...</Typography>
                                            </Box>
                                        ) : detailErrors[summary.id] ? (
                                            <Box sx={{ textAlign: 'center', py: 3 }}>
                                                <Typography color="text.secondary">โหลดรายละเอียดไม่สำเร็จ</Typography>
                                                <Button onClick={() => void loadOrderDetails(summary.id)} sx={{ mt: 1 }}>ลองอีกครั้ง</Button>
                                            </Box>
                                        ) : orderList ? (
                                        <Box sx={{ px: { xs: 2, sm: 3 } }}>
                                            {orderList.orders.map((item) => (
                                                <Box
                                                    key={item.id}
                                                    sx={{
                                                        py: 1.5,
                                                        display: 'grid',
                                                        gridTemplateColumns: '1fr auto',
                                                        alignItems: 'center',
                                                        gap: 0.5,
                                                        borderBottom: 1,
                                                        borderColor: 'divider',
                                                    }}
                                                >
                                                    <Typography sx={{ fontWeight: 700 }}>{item.product.thaiName}</Typography>
                                                    <Typography color="text.secondary">
                                                        x {item.quantity}
                                                    </Typography>
                                                    <Typography variant="body2" color="text.secondary">
                                                        {formatPrice(item.price)} ต่อรายการ
                                                    </Typography>
                                                    <Typography sx={{ textAlign: 'right', fontWeight: 700 }}>
                                                        {formatPrice(item.price * item.quantity)}
                                                    </Typography>
                                                </Box>
                                            ))}
                                        </Box>
                                        ) : null}

                                        {orderList && <Box sx={{ py: 2, px: { xs: 2, sm: 3 }, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Typography sx={{ fontWeight: 700 }}>ยอดรวม</Typography>
                                            <Typography variant="h6" sx={{ fontWeight: 700 }}>
                                                {formatPrice(total)}
                                            </Typography>
                                        </Box>}
                                    </AccordionDetails>
                                </Accordion>
                            )
                        })}
                    </Box>
                )}
            </Container>
            <FeedbackSnackbar
                message={error ? { severity: 'error', text: error } : null}
                onClose={() => setError(null)}
            />
        </Box>
    )
}
