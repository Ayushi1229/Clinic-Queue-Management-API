import { useState, useEffect } from 'react'
import {
    Box,
    Typography,
    Paper,
    Button,
    TextField,
    Alert,
    CircularProgress,
    Divider,
    Card,
    CardContent,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
} from '@mui/material'
import LogoutIcon from '@mui/icons-material/Logout'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'

const createTimeSlots = () => {
    const slots = []
    const formatSlotTime = (totalMinutes) => {
        const hour24 = Math.floor(totalMinutes / 60)
        const minute = totalMinutes % 60
        const hour12 = hour24 % 12 || 12
        return `${hour12}:${String(minute).padStart(2, '0')}`
    }

    for (let start = 9 * 60; start < 20 * 60; start += 15) {
        const end = start + 15
        const value = `${String(Math.floor(start / 60)).padStart(2, '0')}:${String(start % 60).padStart(2, '0')}`
        const label = `${formatSlotTime(start)}-${formatSlotTime(end)}`
        slots.push({ value, label })
    }
    return slots
}

const timeSlots = createTimeSlots()

const getTimeSlotRange = (startTime) => {
    if (!startTime) return ''

    const [h, m] = startTime.split(':').map(Number)
    const total = h * 60 + m + 15
    const endHour = Math.floor(total / 60)
    const endMin = total % 60
    const end = `${String(endHour).padStart(2, '0')}:${String(endMin).padStart(2, '0')}`

    return `${startTime}-${end}`
}

const getBackendErrorMessage = (err) => {
    const data = err?.response?.data
    if (!data) return ''

    if (typeof data === 'string') return data

    if (typeof data.message === 'string') return data.message
    if (Array.isArray(data.message)) return data.message.join(', ')

    if (typeof data.error === 'string') return data.error

    if (Array.isArray(data.detail)) {
        const details = data.detail
            .map((d) => {
                const field = Array.isArray(d?.loc) ? d.loc[d.loc.length - 1] : 'field'
                const msg = d?.msg || 'Invalid value'
                return `${field}: ${msg}`
            })
            .join(', ')
        if (details) return details
    }

    if (data.errors && typeof data.errors === 'object') {
        const items = Object.entries(data.errors)
            .map(([field, value]) => {
                if (Array.isArray(value)) return `${field}: ${value.join(', ')}`
                if (typeof value === 'string') return `${field}: ${value}`
                return `${field}: Required`
            })
            .join(', ')
        if (items) return items
    }

    return ''
}

const normalizeAppointment = (item, index) => {
    const doctor = item?.doctor || {}
    const doctorName = item?.doctorName || doctor?.name || doctor?.fullName || 'N/A'

    return {
        id: item?.id ?? item?._id ?? index,
        doctorName,
        status: item?.status || 'scheduled',
        appointmentDate: item?.appointmentDate || item?.scheduledDate || item?.date || '',
        timeSlot: item?.timeSlot || item?.scheduledTime || item?.time || '',
        notes: item?.notes || item?.reason || '',
    }
}

export default function PatientDashboard() {
    const { user, logout } = useAuth()
    const [nowTab, setNowTab] = useState(0)

    const [myAppts, setMyAppts] = useState([])
    const [apptLoad, setApptLoad] = useState(false)

    const [formData, setFormData] = useState({ date: '', time: '', notes: '' })
    const [bookLoad, setBookLoad] = useState(false)
    const [bookNote, setBookNote] = useState({ type: '', text: '' })

    const [myPres, setMyPres] = useState([])
    const [presLoad, setPresLoad] = useState(false)

    const [myReps, setMyReps] = useState([])
    const [repLoad, setRepLoad] = useState(false)

    useEffect(() => {
        if (nowTab === 0) getAppts()
        if (nowTab === 2) getPres()
        if (nowTab === 3) getReps()
    }, [nowTab])

    const getAppts = async () => {
        setApptLoad(true)
        try {
            const res = await api.get('/appointments/my')
            const list =
                (Array.isArray(res.data) && res.data) ||
                res.data?.appointments ||
                res.data?.data ||
                res.data?.items ||
                []

            setMyAppts(list.map((item, index) => normalizeAppointment(item, index)))
        } catch (e) {
            console.error(e)
        } finally {
            setApptLoad(false)
        }
    }

    const getPres = async () => {
        setPresLoad(true)
        try {
            const res = await api.get('/prescriptions/my')
            const data = Array.isArray(res.data) ? res.data : res.data.prescriptions || []
            setMyPres(data)
        } catch (e) {
            console.error(e)
        } finally {
            setPresLoad(false)
        }
    }

    

    const getReps = async () => {
        setRepLoad(true)
        try {
            const res = await api.get('/reports/my')
            const data = Array.isArray(res.data) ? res.data : res.data.reports || []
            setMyReps(data)
        } catch (e) {
            console.error(e)
        } finally {
            setRepLoad(false)
        }
    }

    const bookAppt = async () => {
        if (!formData.date || !formData.date.trim()) {
            setBookNote({ type: 'error', text: 'Please select a date.' })
            return
        }
        if (!formData.time || !formData.time.trim()) {
            setBookNote({ type: 'error', text: 'Please select a time slot.' })
            return
        }
        
        setBookLoad(true)
        setBookNote({ type: '', text: '' })

        const timeSlot = getTimeSlotRange(formData.time)
        try {
            await api.post('/appointments', {
                appointmentDate: formData.date,
                timeSlot,
            })

            setBookNote({ type: 'success', text: 'Appointment Successfully Booked' })
            setFormData({ date: '', time: '', notes: '' })
            getAppts()
            setNowTab(0)
        } catch (err) {
            const backendMessage = getBackendErrorMessage(err)

            setBookNote({
                type: 'error',
                text: backendMessage || 'Cannot book appointment. Please check date/time and try again.',
            })
        } finally {
            setBookLoad(false)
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
                    <Typography variant="h6">Patient Page</Typography>
                    <Typography variant="body2" color="text.secondary">
                        {user?.clinicName} {user?.name ? `- ${user.name}` : ''}
                    </Typography>
                </Box>
                <Button onClick={logout} startIcon={<LogoutIcon />} variant="text">
                    Logout
                </Button>
            </Box>

            <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                <Button variant={nowTab === 0 ? 'contained' : 'outlined'} size="small" onClick={() => setNowTab(0)}>
                    My Appointments
                </Button>
                <Button variant={nowTab === 1 ? 'contained' : 'outlined'} size="small" onClick={() => setNowTab(1)}>
                    Book Appointment
                </Button>
                <Button variant={nowTab === 2 ? 'contained' : 'outlined'} size="small" onClick={() => setNowTab(2)}>
                    Prescriptions
                </Button>
                <Button variant={nowTab === 3 ? 'contained' : 'outlined'} size="small" onClick={() => setNowTab(3)}>
                    Reports
                </Button>
            </Box>

            <Box>

                {nowTab === 0 && (
                    <Box>
                        <Typography variant="h6" mb={2}>
                            My Appointments
                        </Typography>
                        {apptLoad ? (
                            <CircularProgress />
                        ) : myAppts.length === 0 ? (
                            <Typography color="text.secondary">No appointments found.</Typography>
                        ) : (
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                {myAppts.map((a, i) => (
                                    <Card key={a.id || i} variant="outlined">
                                        <CardContent>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <Box>
                                                    <Typography>Dr. {a.doctorName}</Typography>
                                                    <Typography variant="body2" color="text.secondary">
                                                        {a.appointmentDate} {a.timeSlot}
                                                    </Typography>
                                                    {a.notes && (
                                                        <Typography variant="body2" mt={0.5}>
                                                            Notes: {a.notes}
                                                        </Typography>
                                                    )}
                                                </Box>
                                                <Typography variant="body2">{a.status || 'scheduled'}</Typography>
                                            </Box>
                                        </CardContent>
                                    </Card>
                                ))}
                            </Box>
                        )}
                    </Box>
                )}

                {nowTab === 1 && (
                    <Paper elevation={1} sx={{ p: 2, maxWidth: 460 }}>
                        <Typography variant="h6" mb={1}>
                            Book New Appointment
                        </Typography>
                        <Divider sx={{ mb: 2 }} />

                        {bookNote.text && (
                            <Alert
                                severity={bookNote.type}
                                sx={{ mb: 2 }}
                                onClose={() => setBookNote({ type: '', text: '' })}
                            >
                                {bookNote.text}
                            </Alert>
                        )}

                        <form>
                            <TextField
                                fullWidth
                                label="Preferred Date *"
                                type="date"
                                value={formData.date}
                                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                margin="normal"
                                InputLabelProps={{ shrink: true }}
                                size="small"
                            />
                            <FormControl fullWidth margin="normal">
                                <InputLabel id="preferred-time-label">Preferred Time *</InputLabel>
                                <Select
                                    labelId="preferred-time-label"
                                    label="Preferred Time *"
                                    value={formData.time}
                                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                                    size="small"
                                >
                                    <MenuItem value="" disabled>
                                        Select Your Appropriate Time Slot
                                    </MenuItem>
                                    {timeSlots.map((slot) => (
                                        <MenuItem key={slot.value} value={slot.value}>
                                            {slot.label}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            <TextField
                                fullWidth
                                label="Reason / Notes"
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                margin="normal"
                                multiline
                                rows={3}
                                placeholder="Provide a short discription of your symptons or reasons for consultation"
                                size="small"
                            />
                            <Button
                                type="button"
                                variant="contained"
                                sx={{ mt: 2 }}
                                disabled={bookLoad}
                                onClick={bookAppt}
                            >
                                {bookLoad ? <CircularProgress size={20} color="inherit" /> : 'Book Appointment'}
                            </Button>
                        </form>
                    </Paper>
                )}

                {nowTab === 2 && (
                    <Box>
                        <Typography variant="h6" mb={2}>
                            My Prescriptions
                        </Typography>
                        {presLoad ? (
                            <CircularProgress />
                        ) : myPres.length === 0 ? (
                            <Typography color="text.secondary">No prescriptions found.</Typography>
                        ) : (
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                {myPres.map((p, i) => (
                                    <Card key={p.id || i} variant="outlined">
                                        <CardContent>
                                            <Typography mb={0.5}>
                                                Prescription #{i + 1}
                                            </Typography>
                                            <Typography variant="body2">
                                                <b>Medicines:</b> {Array.isArray(p.medicines)
                                                    ? p.medicines
                                                        .map((item) => {
                                                            if (typeof item === 'string') return item
                                                            if (item && typeof item === 'object') {
                                                                    return [item.name, item.dosage, item.duration]
                                                                    .filter(Boolean)
                                                                    .join(' - ')
                                                            }
                                                            return ''
                                                        })
                                                        .filter(Boolean)
                                                        .join(', ') || '—'
                                                    : p.medicines || p.medication || '—'}
                                            </Typography>
                                            <Typography variant="body2">
                                                <b>Instructions:</b> {p.instructions || '—'}
                                            </Typography>
                                            {p.notes && (
                                                <Typography variant="body2">
                                                    <b>Notes:</b> {p.notes}
                                                </Typography>
                                            )}
                                            <Typography variant="caption" color="text.secondary">
                                                {p.createdAt ? new Date(p.createdAt).toLocaleDateString() : ''}
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                ))}
                            </Box>
                        )}
                    </Box>
                )}

                {nowTab === 3 && (
                    <Box>
                        <Typography variant="h6" mb={2}>
                            My Reports
                        </Typography>
                        {repLoad ? (
                            <CircularProgress />
                        ) : myReps.length === 0 ? (
                            <Typography color="text.secondary">No reports found.</Typography>
                        ) : (
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                {myReps.map((r, i) => (
                                    <Card key={r.id || i} variant="outlined">
                                        <CardContent>
                                            <Typography mb={0.5}>
                                                {r.diagnosis || r.reportTitle || r.title || `Report #${i + 1}`}
                                            </Typography>
                                            <Typography variant="body2">
                                                <b>Diagnosis:</b> {r.diagnosis || r.findings || '—'}
                                            </Typography>
                                            <Typography variant="body2">
                                                <b>Test Recommended:</b> {r.testRecommended || r.recommendations || '—'}
                                            </Typography>
                                            <Typography variant="body2">
                                                <b>Remarks:</b> {r.remarks || '—'}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : ''}
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                ))}
                            </Box>
                        )}
                    </Box>
                )}
            </Box>
        </Box>
    )
}
