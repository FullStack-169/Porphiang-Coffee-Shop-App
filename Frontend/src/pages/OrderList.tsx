
import { useEffect, useState } from 'react'
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Box,
    Button,
    Chip,
    Container,
    Divider,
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

async function loadOrders(search = '', signal?: AbortSignal): Promise<OrderListDetail[]> {
    const query = new URLSearchParams({ limit: '100', search })
    const response = await fetchJson<{ data: OrderListSummary[] }>(`/api/orders?${query}`, signal)
    const details = await Promise.all(
        response.data.map(({ id }) =>
            fetchJson<{ data: OrderListDetail }>(`/api/orders/${id}`, signal),
        ),
    )
    return details.map(({ data }) => data)
}

export default function OrderList() {
    const [orders, setOrders] = useState<OrderListDetail[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [searchText, setSearchText] = useState('')

    const fetchOrders = async (search = '') => {
        const controller = new AbortController()
        setIsLoading(true)
        setError(null)

        try {
            setOrders(await loadOrders(search, controller.signal))
        } catch (fetchError) {
            if (controller.signal.aborted) return
            console.error('Failed to fetch orders:', fetchError)
            setError('ไม่สามารถโหลดรายการสั่งซื้อได้ กรุณาลองอีกครั้ง')
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        const controller = new AbortController()
        void loadOrders('', controller.signal)
            .then(setOrders)
            .catch((fetchError: unknown) => {
                if (controller.signal.aborted) return
                console.error('Failed to fetch orders:', fetchError)
                setError('ไม่สามารถโหลดรายการสั่งซื้อได้ กรุณาลองอีกครั้ง')
            })
            .finally(() => {
                setIsLoading(false)
            })
        return () => controller.abort()
    }, [])

    const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        void fetchOrders(searchText.trim())
    }

    return (
        <Box component="main" sx={{ py: { xs: 3, sm: 5 }}}>
            <Container>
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
                        <Button type="submit" variant="contained" sx={{ minWidth: { sm: 140 } }}>
                            ค้นหา
                        </Button>
                    </Box>
                </Box>

                {isLoading ? (
                    <LoadingOverlay text="กำลังโหลดรายการสั่งซื้อ..." />
                ) : orders.length === 0 ? (
                    (<Typography align="center">ไม่พบรายการสั่งซื้อ</Typography>)
                ) : (
                    <Box sx={{ display: 'grid', gap: 2 }}>
                        {orders.map((orderList) => {
                            const total = orderList.orders.reduce(
                                (sum, item) => sum + item.price * item.quantity,
                                0,
                            )

                            return (
                                <Accordion
                                    key={orderList.id}
                                    disableGutters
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
                                        aria-controls={`order-${orderList.id}-content`}
                                        id={`order-${orderList.id}-header`}
                                        sx={{ px: { xs: 2, sm: 3 } }}
                                    >
                                        <Box sx={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
                                            <Box>
                                                <Typography component="h2" variant="h6" sx={{ fontWeight: 700 }}>
                                                    {orderList.customerName}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                                                    สั่งซื้อเมื่อ {formatCreatedDate(orderList.createdAt)}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    รหัสคำสั่งซื้อ {orderList.id}
                                                </Typography>
                                            </Box>
                                            <Chip label={`${orderList.orders.length} รายการ`} color="primary" variant="outlined" sx={{mr: 2}}/>
                                        </Box>
                                    </AccordionSummary>

                                    <AccordionDetails sx={{ p: 0 }}>
                                        <Divider />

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

                                        <Box sx={{ py: 2, px: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Typography sx={{ fontWeight: 700 }}>ยอดรวม</Typography>
                                            <Typography variant="h6" sx={{ fontWeight: 700 }}>
                                                {formatPrice(total)}
                                            </Typography>
                                        </Box>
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
