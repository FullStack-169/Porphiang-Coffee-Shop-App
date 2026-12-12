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
        <Card>
            <CardContent sx={{ display: 'flex', flexDirection: 'column' }}>
                <Typography component="h3" variant="h6" sx={{ mb: 1 }}>{props.product.thaiName}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1, flexGrow: 1 }}>
                    {props.product.description}
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>฿{props.product.price}</Typography>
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
                {!props.isInCart ?
                    (<>
                        <Button onClick={() => props.handleAddCart(props.product, quantity)} variant="contained" fullWidth sx={{ mt: 1.5 }}>ใส่ในตะกร้า</Button> 
                    </>)
                    : <>
                        <Button onClick={() => props.handleRemoveCart(props.product)} variant="outlined" fullWidth sx={{ mt: 1.5 }}>ถอนจากตะกร้า</Button> 
                    </>
                }
            </CardContent>
        </Card>
    );
}