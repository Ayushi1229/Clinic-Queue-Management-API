import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import {
    Box,
    Button,
    TextField,
    Typography,
    Paper,
    Alert,
    CircularProgress,
    InputAdornment,
    IconButton,
} from '@mui/material'
import Visibility from '@mui/icons-material/Visibility'
import VisibilityOff from '@mui/icons-material/VisibilityOff'

export default function Login() {
    const { login } = useAuth()
    const [myMail, setMyMail] = useState('')
    const [myPass, setMyPass] = useState('')
    const [seePass, setSeePass] = useState(false)
    const [errMsg, setErrMsg] = useState('')
    const [btnWait, setBtnWait] = useState(false)

    const doLogin = async (e) => {
        e.preventDefault()
        setErrMsg('')

        if (!myMail.trim() || !myPass.trim()) {
            setErrMsg('Please enter email and password.')
            return
        }

        setBtnWait(true)
        try {
            await login(myMail, myPass)
        } catch (err) {
            setErrMsg(err.response?.data?.message || 'Invalid email or password.')
        } finally {
            setBtnWait(false)
        }
    }

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: '#f4f4f4',
                px: 2,
            }}
        >
            <Paper elevation={1} sx={{ p: 3, width: '100%', maxWidth: 360 }}>
                <Box sx={{ mb: 2 }}>
                    <Typography variant="h6" fontWeight={600}>
                        Login
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Enter your account details.
                    </Typography>
                </Box>

                {errMsg && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {errMsg}
                    </Alert>
                )}

                <form onSubmit={doLogin} noValidate>
                    <TextField
                        fullWidth
                        label="Email"
                        type="email"
                        value={myMail}
                        onChange={(e) => setMyMail(e.target.value)}
                        margin="normal"
                        autoFocus
                        size="small"
                    />
                    <TextField
                        fullWidth
                        label="Password"
                        type={seePass ? 'text' : 'password'}
                        value={myPass}
                        onChange={(e) => setMyPass(e.target.value)}
                        margin="normal"
                        size="small"
                        InputProps={{
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton onClick={() => setSeePass(!seePass)} edge="end" size="small">
                                        {seePass ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                                    </IconButton>
                                </InputAdornment>
                            ),
                        }}
                    />
                    <Button
                        fullWidth
                        type="submit"
                        variant="contained"
                        sx={{ mt: 2 }}
                        disabled={btnWait}
                    >
                        {btnWait ? <CircularProgress size={24} color="inherit" /> : 'Login'}
                    </Button>
                </form>
            </Paper>
        </Box>
    )
}
