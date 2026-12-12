import { Box, CircularProgress, Typography } from "@mui/material";

export default function LoadingOverlay({ text = "กำลังโหลด..." }: { text: string }) {
    return <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5, py: 8 }}>
        <CircularProgress />
        <Typography color="text.secondary">{text}</Typography>
    </Box>
}