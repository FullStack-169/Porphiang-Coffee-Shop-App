import { Box, Button, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material'

interface FilterProps {
    value: string;
    setValue: (value: string) => void;
    handleConfirm: () => void;
    formats: string[];
    handleFormat: (value: string[]) => void;
}

export default function Filter({ value, setValue, handleConfirm, formats, handleFormat}: FilterProps) {
    return (
        <Box component="form" onSubmit={(event) => { event.preventDefault(); handleConfirm(); }}
            sx={{ display: 'flex', gap: 1, justifyContent: 'center', mb: 3, maxWidth: 520, mx: 'auto' }}>
            <ToggleButtonGroup
                value={formats}
                onChange={(_, values: string[]) => handleFormat(values)}
            >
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
                value={value}
                onChange={(event) => setValue(event.target.value)}
            />
            <Button type="submit" variant="contained">ค้นหา</Button>
        </Box>
    )
}