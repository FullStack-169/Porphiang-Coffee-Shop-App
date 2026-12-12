import { Alert, Snackbar } from '@mui/material'
import type { AlertColor } from '@mui/material'

export interface SnackbarMessage {
  severity: AlertColor
  text: string
}

interface FeedbackSnackbarProps {
  message: SnackbarMessage | null
  onClose: () => void
}

export default function FeedbackSnackbar({ message, onClose }: FeedbackSnackbarProps) {
  return (
    <Snackbar
      open={message !== null}
      autoHideDuration={5000}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
    >
      <div>
        {message && (
          <Alert severity={message.severity} onClose={onClose} sx={{ width: '100%' }}>
            {message.text}
          </Alert>
        )}
      </div>
    </Snackbar>
  )
}
