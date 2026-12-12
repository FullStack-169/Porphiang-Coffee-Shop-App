import { useState } from 'react'
import { Box, Button, Card, CardContent, Chip, Typography } from '@mui/material'
import NumberSpinner from './NumberSpinner';
import type { Product } from '../types';

interface CoffeeCardProps {
    product: Product;
    isInCart: boolean;
    handleAddCart: (product: Product, quantity: number) => void;
    handleRemoveCart: (product: Product) => void;
}

const categoryLabels: Record<string, string> = {
    beverage: 'เครื่องดื่ม',
    bakery: 'เบเกอรี่',
};

function mapCategoryLabel(category: string): string {
    return categoryLabels[category] ?? category;
}

export default function CoffeeCard(props: CoffeeCardProps) {
    const [quantity, setQuantity] = useState(1);

    return (
        <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', borderRadius: 3 }}>
            <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, flexGrow: 1, p: 2.5 }}>
                <Typography component="h3" variant="h6" sx={{ fontWeight: 700, minHeight: '3.5rem' }}>
                    {props.product.thaiName}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1, minHeight: '2.5rem' }}>
                    {props.product.description}
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                    <Typography variant="h5" component="p" sx={{ fontWeight: 700 }}>
                        ฿{props.product.price.toLocaleString('th-TH')}
                    </Typography>
                    <Chip label={mapCategoryLabel(props.product.category)} size="small" />
                </Box>
                <NumberSpinner
                    label="จำนวน"
                    size="small"
                    disabled={props.isInCart}
                    value={quantity}
                    min={1}
                    max={100}
                    onValueChange={(value) => setQuantity(value ?? 1)}
                />
                {props.isInCart ? (
                    <Button
                        onClick={() => props.handleRemoveCart(props.product)}
                        variant="outlined"
                        color="error"
                        fullWidth
                        size="large"
                    >
                        ถอนจากตะกร้า
                    </Button>
                ) : (
                    <Button
                        onClick={() => props.handleAddCart(props.product, quantity)}
                        variant="contained"
                        fullWidth
                        size="large"
                    >
                        เพิ่มลงตะกร้า
                    </Button>
                )}
            </CardContent>
        </Card>
    );
}