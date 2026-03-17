import { useState } from 'react'
import {
    Box,
    Typography,
    Paper,
    Button,
    TextField,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Alert,
    CircularProgress,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
} from '@mui/material'
import LogoutIcon from '@mui/icons-material/Logout'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'

const fixStatus = (status) => {
    if (status === 'in-progress') return 'in_progress'
    return status || 'waiting'
}

const nextStatusList = (status) => {
    const currentStatus = fixStatus(status)

    if (currentStatus === 'waiting') {
        return ['in_progress', 'skipped']
    }
    if (currentStatus === 'in_progress') {
        return ['done']
    }
    return []
}

const apiStatus = (status) => {
    if (status === 'in_progress') return 'in-progress'
    return status
}

const showStatus = (status) => {
    const normalizedStatus = fixStatus(status)
    if (normalizedStatus === 'in_progress') return 'in-progress'
    return normalizedStatus
}

const fixQueueItem = (item, index) => {
    const appointment = item?.appointment || {}
    const patient = item?.patient || appointment?.patient || item?.user || appointment?.user || {}
    const doctor = item?.doctor || appointment?.doctor || {}

    const patientText =
        item?.patientName ||
        patient?.name ||
        patient?.fullName ||
        patient?.username ||
        [patient?.firstName, patient?.lastName].filter(Boolean).join(' ') ||
        '—'

    const doctorText =
        item?.doctorName ||
        doctor?.name ||
        doctor?.fullName ||
        [doctor?.firstName, doctor?.lastName].filter(Boolean).join(' ') ||
        '—'

    return {
        id: item?.id ?? item?.queueId ?? item?._id ?? appointment?.queueId ?? appointment?.id ?? index,
        appointmentId:
            item?.appointmentId ??
            item?.appointment_id ??
            appointment?.id ??
            appointment?._id ??
            item?.id ??
            null,
        tokenNumber:
            item?.tokenNumber ||
            item?.token ||
            item?.queueNumber ||
            appointment?.tokenNumber ||
            `T${index + 1}`,
        patientName: patientText,
        doctorName: doctorText,
        timeSlot:
            item?.timeSlot ||
            appointment?.timeSlot ||
            item?.scheduledTime ||
            appointment?.scheduledTime ||
            item?.time ||
            appointment?.time ||
            '—',
        status: fixStatus(item?.status || appointment?.status || 'waiting'),
    }
}

export default function ReceptionistDashboard() {
    const { user, logout } = useAuth()

    const todayVal = new Date().toISOString().split('T')[0]
    const [dayVal, setDayVal] = useState(todayVal)
    const [dayList, setDayList] = useState([])
    const [pageLoad, setPageLoad] = useState(false)
    const [pageErr, setPageErr] = useState('')

    const [nowUpdateId, setNowUpdateId] = useState(null)
    const [updateNote, setUpdateNote] = useState({ id: null, type: '', text: '' })

    const getQueue = async () => {
        setPageLoad(true)
        setPageErr('')
        setDayList([])
        try {
            const res = await api.get(`/queue?date=${dayVal}`)
            const list =
                (Array.isArray(res.data) && res.data) ||
                res.data?.queue ||
                res.data?.queues ||
                res.data?.appointments ||
                res.data?.data ||
                res.data?.items ||
                res.data?.result ||
                []

            setDayList(list.map((item, index) => fixQueueItem(item, index)))
        } catch (e) {
            setPageErr('Failed To Load Data In Queue.Try Again.')
            console.error(e)
        } finally {
            setPageLoad(false)
        }
    }

    const changeStatus = async (queueId, newStatus) => {
        setNowUpdateId(queueId)
        setUpdateNote({ id: null, type: '', text: '' })
        try {
            await api.patch(`/queue/${queueId}`, { status: apiStatus(newStatus) })
            setDayList((prev) =>
                prev.map((item) => (String(item.id) === String(queueId) ? { ...item, status: newStatus } : item))
            )
            setUpdateNote({ id: queueId, type: 'success', text: 'Status Updated.' })
        } catch (err) {
            setUpdateNote({
                id: queueId,
                type: 'error',
                text:
                    err.response?.data?.message ||
                    err.response?.data?.error ||
                    'Fail To Update Status.',
            })
        } finally {
            setNowUpdateId(null)
            setTimeout(() => setUpdateNote({ id: null, type: '', text: '' }), 3000)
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
                    <Typography variant="h6">Reception Page</Typography>
                    <Typography variant="body2" color="text.secondary">
                        {user?.clinicName} {user?.name ? `- ${user.name}` : ''}
                    </Typography>
                </Box>
                <Button onClick={logout} startIcon={<LogoutIcon />} variant="text">
                    Logout
                </Button>
            </Box>

            <Box sx={{ p: 1 }}>
                <Typography variant="h6" mb={2}>
                    Daily Queue Management
                </Typography>

                <Paper elevation={1} sx={{ p: 2, mb: 3, display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
                    <TextField
                        label="Select Date"
                        type="date"
                        value={dayVal}
                        onChange={(e) => setDayVal(e.target.value)}
                        InputLabelProps={{ shrink: true }}
                        size="small"
                    />
                    <Button
                        variant="contained"
                        onClick={getQueue}
                        disabled={pageLoad}
                    >
                        {pageLoad ? 'Loading...' : 'View Queue'}
                    </Button>
                </Paper>

                {pageErr && <Alert severity="error" sx={{ mb: 2 }}>{pageErr}</Alert>}

                {dayList.length > 0 ? (
                    <TableContainer component={Paper} elevation={1}>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>#</TableCell>
                                    <TableCell>Token</TableCell>
                                    <TableCell>Patient</TableCell>
                                    <TableCell>Doctor</TableCell>
                                    <TableCell>Time</TableCell>
                                    <TableCell>Current Status</TableCell>
                                    <TableCell>Update Status</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {dayList.map((item, i) => (
                                    <TableRow key={item.id || i} hover>
                                        <TableCell>{i + 1}</TableCell>
                                        <TableCell>
                                            <b>{item.tokenNumber}</b>
                                        </TableCell>
                                        <TableCell>{item.patientName}</TableCell>
                                        <TableCell>{item.doctorName}</TableCell>
                                        <TableCell>{item.timeSlot}</TableCell>
                                        <TableCell>
                                            <Box>
                                                <Typography variant="body2">
                                                    {showStatus(item.status || 'waiting')}
                                                </Typography>
                                                {updateNote.id === item.id && (
                                                    <Typography
                                                        variant="caption"
                                                        color={updateNote.type === 'success' ? 'green' : 'error'}
                                                        display="block"
                                                    >
                                                        {updateNote.text}
                                                    </Typography>
                                                )}
                                            </Box>
                                        </TableCell>
                                        <TableCell>
                                            {nextStatusList(item.status).length === 0 ? (
                                                <Typography variant="body2" color="text.secondary">
                                                    No actions
                                                </Typography>
                                            ) : (
                                            <FormControl size="small" sx={{ minWidth: 140 }}>
                                                <InputLabel>Status</InputLabel>
                                                <Select
                                                    value=""
                                                    label="Status"
                                                    disabled={nowUpdateId === item.id}
                                                    onChange={(e) => changeStatus(item.id, e.target.value)}
                                                    displayEmpty
                                                >
                                                    <MenuItem value="" disabled>
                                                        Select status
                                                    </MenuItem>
                                                    {nextStatusList(item.status).map((s) => (
                                                        <MenuItem key={s} value={s}>
                                                            {showStatus(s)}
                                                        </MenuItem>
                                                    ))}
                                                </Select>
                                            </FormControl>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                ) : (
                    !pageLoad && (
                        <Typography color="text.secondary">
                            Select Your Date and Click on "View Queue" To Load The Data From Queue.
                        </Typography>
                    )
                )}
            </Box>
        </Box>
    )
}
