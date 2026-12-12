import { useState } from 'react'
import { Box, Button, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material'

interface FilterProps {
    value: string;
    handleConfirm: (value: string) => void;
    formats: string[];
    handleFormat: (value: string[]) => void;
}

export default function Filter({ value, handleConfirm, formats, handleFormat }: FilterProps) {
    const [searchText, setSearchText] = useState(value);

    return (
        <Box component="form" onSubmit={(event) => { event.preventDefault(); handleConfirm(searchText); }}
            sx={{
                display: 'flex',
                gap: 1.5,
                justifyContent: 'center',
                justifyItems: 'center',
                flexDirection: "column",
                mb: 3,
                mx: 'auto',
                '@media (min-width: 600px)': {
                    flexDirection: "row"
                },
            }}>
            <ToggleButtonGroup
                value={formats}
                onChange={(_, values: string[]) => handleFormat(values)}
                fullWidth
                sx={{
                    '@media (min-width: 600px)': {
                        width: 500,
                    },
                }}>
                <ToggleButton value="beverage" aria-label="beverage">
                    <Typography>เครื่องดื่ม</Typography>
                </ToggleButton>
                <ToggleButton value="bakery" aria-label="bakery">
                    <Typography>เบเกอรี่</Typography>
                </ToggleButton>
            </ToggleButtonGroup>

            <TextField
                size="small"
                label="ค้นหาเมนูกาแฟ"
                variant="filled"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                fullWidth
            />
            <Button type="submit" variant="contained" sx={{
                '@media (min-width: 600px)': {
                    width: 200,
                },
            }}>
                ค้นหา
            </Button>
        </Box>
    )
}