import { useState, useEffect } from 'react'
import {
    Box,
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Button,
    TextField,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Alert,
    CircularProgress,
    IconButton,
    Divider,
} from '@mui/material'
import LogoutIcon from '@mui/icons-material/Logout'
import RefreshIcon from '@mui/icons-material/Refresh'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function AdminDashboard() {
    const { user, logout } = useAuth()
    const [nowTab, setNowTab] = useState(0)

    const [clinicData, setClinicData] = useState(null)
    const [clinicLoad, setClinicLoad] = useState(false)

    
    const [userList, setUserList] = useState([])
    const [userLoad, setUserLoad] = useState(false)

    const [userForm, setUserForm] = useState({ name: '', email: '', password: '', role: 'doctor' })
    const [makeUser, setMakeUser] = useState(false)
    const [pageMsg, setPageMsg] = useState({ type: '', text: '' })

    useEffect(() => {
        getClinic()
        getUsers()
    }, [])

    const getClinic = async () => {
        setClinicLoad(true)
        try {
            const res = await api.get('/admin/clinic')
            const raw = res.data?.clinic || res.data?.data || res.data
            setClinicData(raw)
        } catch (e) {
            console.error('Failed to load clinic:', e)
        } finally {
            setClinicLoad(false)
        }
    }

    const getUsers = async () => {
        setUserLoad(true)
        try {
            const res = await api.get('/admin/users')
            const data =
                (Array.isArray(res.data) && res.data) ||
                res.data?.users ||
                res.data?.data ||
                res.data?.result ||
                []
            setUserList(data)
        } catch (e) {
            console.error('Failed to load users:', e)
        } finally {
            setUserLoad(false)
        }
    }

    const addUser = async () => {
        if (!userForm.name.trim()) {
            setPageMsg({ type: 'error', text: 'Full name is required.' })
            return
        }
        if (!userForm.email.trim()) {
            setPageMsg({ type: 'error', text: 'Email is required.' })
            return
        }
        if (!userForm.password.trim()) {
            setPageMsg({ type: 'error', text: 'Password is required.' })
            return
        }
        setMakeUser(true)
        setPageMsg({ type: '', text: '' })
        try {
            await api.post('/admin/users', userForm)
            setPageMsg({ type: 'success', text: 'User Created' })
            setUserForm({ name: '', email: '', password: '', role: 'doctor' })
            getUsers() 
        } catch (err) {
            setPageMsg({
                type: 'error',
                text: err.response?.data?.message || 'User Not Created. Please try again.',
            })
        } finally {
            setMakeUser(false)
        }
    }

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: '#f4f4f4', p: 2 }}>
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    mb: 2,
                    borderBottom: '1px solid #dcdcdc',
                    pb: 1,
                }}
            >
                <Box>
                    <Typography variant="h6">Admin Panel</Typography>
                    <Typography variant="body2" color="text.secondary">
                        {user?.clinicName} {user?.name ? `- ${user.name}` : ''}
                    </Typography>
                </Box>
                <Button onClick={logout} startIcon={<LogoutIcon />} variant="text">
                    Logout
                </Button>
            </Box>

            <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                <Button
                    variant={nowTab === 0 ? 'contained' : 'outlined'}
                    size="small"
                    onClick={() => setNowTab(0)}
                >
                    Clinic Info
                </Button>
                <Button
                    variant={nowTab === 1 ? 'contained' : 'outlined'}
                    size="small"
                    onClick={() => setNowTab(1)}
                >
                    Users
                </Button>
                <Button
                    variant={nowTab === 2 ? 'contained' : 'outlined'}
                    size="small"
                    onClick={() => setNowTab(2)}
                >
                    Create User
                </Button>
            </Box>

            <Box>

                
                {nowTab === 0 && (
                    <Paper elevation={1} sx={{ p: 2, maxWidth: 520 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                            <Typography variant="h6">
                                Clinic Details
                            </Typography>
                            <IconButton onClick={getClinic} size="small">
                                <RefreshIcon />
                            </IconButton>
                        </Box>
                        <Divider sx={{ mb: 2 }} />
                        {clinicLoad ? (
                            <CircularProgress />
                        ) : clinicData ? (
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                <Typography><b>Name:</b> {clinicData.name || clinicData.clinicName || '—'}</Typography>
                                <Typography><b>Clinic Code:</b> {clinicData.code || clinicData.clinicCode || clinicData.registrationCode || '—'}</Typography>
                                <Typography><b>Email:</b> {clinicData.email || '—'}</Typography>
                                <Typography><b>Phone:</b> {clinicData.phone || clinicData.phoneNumber || clinicData.contact || '—'}</Typography>
                                <Typography><b>Address:</b> {clinicData.address || clinicData.location || '—'}</Typography>
                                {clinicData.city && <Typography><b>City:</b> {clinicData.city}</Typography>}
                                {clinicData.state && <Typography><b>State:</b> {clinicData.state}</Typography>}
                            </Box>
                        ) : (
                            <Typography color="text.secondary">No clinic data available.</Typography>
                        )}
                    </Paper>
                )}

                
                {nowTab === 1 && (
                    <Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                            <Typography variant="h6">
                                All Users ({userList.length})
                            </Typography>
                            <Button
                                startIcon={<RefreshIcon />}
                                onClick={getUsers}
                                size="small"
                                variant="outlined"
                            >
                                Refresh
                            </Button>
                        </Box>
                        {userLoad ? (
                            <CircularProgress />
                        ) : (
                            <TableContainer component={Paper} elevation={1}>
                                <Table>
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>#</TableCell>
                                            <TableCell>Name</TableCell>
                                            <TableCell>Email</TableCell>
                                            <TableCell>Role</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {userList.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={4} align="center">
                                                    Users Not Found.
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            userList.map((u, i) => (
                                                <TableRow key={u.id || u._id || i} hover>
                                                    <TableCell>{i + 1}</TableCell>
                                                    <TableCell>
                                                        {u.name || u.fullName || [u.firstName, u.lastName].filter(Boolean).join(' ') || '—'}
                                                    </TableCell>
                                                    <TableCell>{u.email || '—'}</TableCell>
                                                    <TableCell>
                                                        {u.role}
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        )}
                    </Box>
                )}

                
                {nowTab === 2 && (
                    <Paper elevation={1} sx={{ p: 2, maxWidth: 480 }}>
                        <Typography variant="h6" mb={1}>
                            Create New User
                        </Typography>
                        <Divider sx={{ mb: 2 }} />

                        {pageMsg.text && (
                            <Alert severity={pageMsg.type} sx={{ mb: 2 }} onClose={() => setPageMsg({ type: '', text: '' })}>
                                {pageMsg.text}
                            </Alert>
                        )}

                        <form onSubmit={(e) => e.preventDefault()} noValidate>
                            <TextField
                                fullWidth
                                label="Full Name"
                                value={userForm.name}
                                onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                                margin="normal"
                            />
                            <TextField
                                fullWidth
                                label="Email"
                                type="email"
                                value={userForm.email}
                                onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                                margin="normal"
                            />
                            <TextField
                                fullWidth
                                label="Password"
                                type="password"
                                value={userForm.password}
                                onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                                margin="normal"
                            />
                            <FormControl fullWidth margin="normal">
                                <InputLabel>Role</InputLabel>
                                <Select
                                    value={userForm.role}
                                    label="Role"
                                    onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                                >
                                    <MenuItem value="doctor">Doctor</MenuItem>
                                    <MenuItem value="receptionist">Receptionist</MenuItem>
                                    <MenuItem value="patient">Patient</MenuItem>
                                </Select>
                            </FormControl>
                            <Button
                                type="button"
                                variant="contained"
                                sx={{ mt: 2 }}
                                disabled={makeUser}
                                onClick={addUser}
                            >
                                {makeUser ? <CircularProgress size={20} color="inherit" /> : 'Create User'}
                            </Button>
                        </form>
                    </Paper>
                )}
            </Box>
        </Box>
    )
}
