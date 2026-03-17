import { useState, useEffect } from 'react'
import {
    Box,
    Typography,
    Paper,
    Button,
    TextField,
    Alert,
    CircularProgress,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Divider,
    Card,
    CardContent,
    CardActions,
} from '@mui/material'
import LogoutIcon from '@mui/icons-material/Logout'
import RefreshIcon from '@mui/icons-material/Refresh'
import MedicationIcon from '@mui/icons-material/Medication'
import AssignmentIcon from '@mui/icons-material/Assignment'
import DeleteIcon from '@mui/icons-material/Delete'
import AddIcon from '@mui/icons-material/Add'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'

const fixQueueItem = (item, index) => {
    const appointment = item?.appointment || {}
    const patient = item?.patient || appointment?.patient || item?.user || appointment?.user || {}

    const patientText =
        item?.patientName ||
        patient?.name ||
        patient?.fullName ||
        patient?.username ||
        [patient?.firstName, patient?.lastName].filter(Boolean).join(' ') ||
        `Patient ${index + 1}`

    return {
        id: item?.id ?? item?.queueId ?? item?._id ?? appointment?.queueId ?? appointment?.id ?? index,
        appointmentId:
            item?.appointmentId ??
            item?.appointment_id ??
            appointment?.id ??
            appointment?._id ??
            item?.id ??
            null,
        patientName: patientText,
        tokenNumber:
            item?.tokenNumber ||
            item?.token ||
            item?.queueNumber ||
            appointment?.tokenNumber ||
            `#${index + 1}`,
        status: item?.status || appointment?.status || 'waiting',
        timeSlot:
            item?.timeSlot ||
            appointment?.timeSlot ||
            item?.scheduledTime ||
            appointment?.scheduledTime ||
            item?.time ||
            appointment?.time ||
            '',
        notes:
            item?.notes ||
            item?.reason ||
            appointment?.notes ||
            appointment?.reason ||
            appointment?.symptoms ||
            '',
    }
}

export default function DoctorDashboard() {
    const { user, logout } = useAuth()
    const [dayQueue, setDayQueue] = useState([])
    const [pageLoad, setPageLoad] = useState(false)
    const [pageErr, setPageErr] = useState('')

    const [showPresBox, setShowPresBox] = useState(false)
    const [pickAppt, setPickAppt] = useState(null)
    const [presData, setPresData] = useState({
        medicineRows: [{ name: '', dosage: '', duration: '' }],
        instructions: '',
        notes: '',
    })
    const [presLoad, setPresLoad] = useState(false)
    const [presNote, setPresNote] = useState({ type: '', text: '' })

    const [showRepBox, setShowRepBox] = useState(false)
    const [repData, setRepData] = useState({ diagnosis: '', testRecommended: '', remarks: '' })
    const [repLoad, setRepLoad] = useState(false)
    const [repNote, setRepNote] = useState({ type: '', text: '' })

    useEffect(() => {
        getQueue()
    }, [])

    const getQueue = async () => {
        setPageLoad(true)
        setPageErr('')
        try {
            const res = await api.get('/doctor/queue')
            const list =
                (Array.isArray(res.data) && res.data) ||
                res.data?.queue ||
                res.data?.queues ||
                res.data?.appointments ||
                res.data?.data ||
                res.data?.items ||
                res.data?.result ||
                []

            setDayQueue(list.map((item, index) => fixQueueItem(item, index)))
        } catch (e) {
            setPageErr("Couldn't load today's queue.")
            console.error(e)
        } finally {
            setPageLoad(false)
        }
    }

    const addMedRow = () => {
        setPresData((prev) => ({
            ...prev,
            medicineRows: [...prev.medicineRows, { name: '', dosage: '', duration: '' }],
        }))
    }

    const removeMedRow = (idx) => {
        setPresData((prev) => ({
            ...prev,
            medicineRows: prev.medicineRows.filter((_, i) => i !== idx),
        }))
    }

    const changeMedRow = (idx, field, value) => {
        setPresData((prev) => ({
            ...prev,
            medicineRows: prev.medicineRows.map((row, i) =>
                i === idx ? { ...row, [field]: value } : row
            ),
        }))
    }

    const openPresBox = (appt) => {
        setPickAppt(appt)
        setPresData({
            medicineRows: [{ name: '', dosage: '', duration: '' }],
            instructions: '',
            notes: '',
        })
        setPresNote({ type: '', text: '' })
        setShowPresBox(true)
    }

    const openRepBox = (appt) => {
        setPickAppt(appt)
        setRepData({ diagnosis: '', testRecommended: '', remarks: '' })
        setRepNote({ type: '', text: '' })
        setShowRepBox(true)
    }

    const savePres = async () => {
        const filledMeds = presData.medicineRows.filter((r) => r.name.trim())
        if (filledMeds.length === 0) {
            setPresNote({ type: 'error', text: 'Please add one medicine atleast.' })
            return
        }
        if (!pickAppt?.appointmentId) {
            setPresNote({ type: 'error', text: 'Appointment ID not found.' })
            return
        }

        const medicinesList = filledMeds.map((r) => ({
            name: r.name.trim(),
            dosage: r.dosage.trim(),
            duration: r.duration.trim(),
        }))

        const payload = {
            medicines: medicinesList,
            notes: [presData.instructions.trim(), presData.notes.trim()].filter(Boolean).join(' | '),
        }

        setPresLoad(true)
        try {
            await api.post(`/prescriptions/${pickAppt.appointmentId}`, payload)
            setPresNote({ type: 'success', text: 'Prescription saved successfully!' })
            setTimeout(() => setShowPresBox(false), 1200)
        } catch (err) {
            const serverMsg =
                err.response?.data?.message ||
                err.response?.data?.error ||
                err.response?.data?.msg ||
                (typeof err.response?.data === 'string' ? err.response.data : null) ||
                `Server error ${err.response?.status || ''}`
            setPresNote({ type: 'error', text: serverMsg })
        } finally {
            setPresLoad(false)
        }
    }

    const saveRep = async () => {
        if (!repData.diagnosis.trim()) {
            setRepNote({ type: 'error', text: 'Please enter the diagnosis.' })
            return
        }
        if (!pickAppt?.appointmentId) {
            setRepNote({ type: 'error', text: 'Appointment ID not found.' })
            return
        }
        setRepLoad(true)
        try {
            await api.post(`/reports/${pickAppt.appointmentId}`, repData)
            setRepNote({ type: 'success', text: 'Report saved successfully!' })
            setTimeout(() => setShowRepBox(false), 1200)
        } catch (err) {
            const serverMsg =
                err.response?.data?.message ||
                err.response?.data?.error ||
                err.response?.data?.msg ||
                (typeof err.response?.data === 'string' ? err.response.data : null) ||
                `Server error ${err.response?.status || ''}`
            setRepNote({ type: 'error', text: serverMsg })
        } finally {
            setRepLoad(false)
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
                    <Typography variant="h6">Doctor Page</Typography>
                    <Typography variant="body2" color="text.secondary">
                        {user?.clinicName} {user?.name ? `- ${user.name}` : ''}
                    </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button onClick={getQueue} startIcon={<RefreshIcon />} variant="text">
                        Refresh
                    </Button>
                    <Button onClick={logout} startIcon={<LogoutIcon />} variant="text">
                        Logout
                    </Button>
                </Box>
            </Box>

            <Box sx={{ p: 1 }}>
                <Typography variant="h6" mb={1}>
                    Today's Queue
                </Typography>
                <Typography variant="body2" color="text.secondary" mb={3}>
                    {new Date().toDateString()}
                </Typography>

                {pageErr && <Alert severity="error" sx={{ mb: 2 }}>{pageErr}</Alert>}

                {pageLoad ? (
                    <CircularProgress />
                ) : dayQueue.length === 0 ? (
                    <Paper elevation={1} sx={{ p: 3, textAlign: 'center' }}>
                        <Typography color="text.secondary">No patients in queue for today.</Typography>
                    </Paper>
                ) : (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {dayQueue.map((item, i) => (
                            <Card key={item.id || i} variant="outlined">
                                <CardContent sx={{ pb: 1 }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <Box>
                                            <Typography>
                                                {item.patientName}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                Token: {item.tokenNumber}
                                                {item.timeSlot && ` · ${item.timeSlot}`}
                                            </Typography>
                                            {item.notes && (
                                                <Typography variant="body2" mt={0.5} color="text.secondary">
                                                    Reason: {item.notes}
                                                </Typography>
                                            )}
                                        </Box>
                                        <Typography variant="body2">{item.status || 'waiting'}</Typography>
                                    </Box>
                                </CardContent>
                                <Divider />
                                <CardActions sx={{ px: 2 }}>
                                    <Button
                                        size="small"
                                        startIcon={<MedicationIcon />}
                                        onClick={() => openPresBox(item)}
                                    >
                                        Add Prescription
                                    </Button>
                                    <Button
                                        size="small"
                                        startIcon={<AssignmentIcon />}
                                        onClick={() => openRepBox(item)}
                                    >
                                        Add Report
                                    </Button>
                                </CardActions>
                            </Card>
                        ))}
                    </Box>
                )}
            </Box>

            <Dialog open={showPresBox} onClose={() => setShowPresBox(false)} maxWidth="md" fullWidth>
                <DialogTitle>
                    Add Prescription
                    {pickAppt?.patientName && (
                        <Typography variant="body2" color="text.secondary">
                            Patient: {pickAppt.patientName}
                        </Typography>
                    )}
                </DialogTitle>
                <DialogContent dividers>
                    {presNote.text && (
                        <Alert severity={presNote.type || 'info'} sx={{ mb: 2 }}>
                            {presNote.text}
                        </Alert>
                    )}

                    <Typography variant="subtitle2" mb={1}>
                        Medicines *
                    </Typography>

                    {presData.medicineRows.map((row, idx) => (
                        <Box
                            key={idx}
                            sx={{
                                display: 'flex',
                                gap: 1,
                                mb: 1.5,
                                alignItems: 'center',
                                flexWrap: 'wrap',
                            }}
                        >
                            <TextField
                                label="Medicine Name"
                                value={row.name}
                                onChange={(e) => changeMedRow(idx, 'name', e.target.value)}
                                size="small"
                                sx={{ flex: 2, minWidth: 150 }}
                                placeholder="e.g., Paracetamol, Aspirin"
                            />
                            <TextField
                                label="Dosage"
                                value={row.dosage}
                                onChange={(e) => changeMedRow(idx, 'dosage', e.target.value)}
                                size="small"
                                sx={{ flex: 1, minWidth: 100 }}
                                placeholder="e.g., 500mg, 1000mg"
                            />
                            <TextField
                                label="Duration"
                                value={row.duration}
                                onChange={(e) => changeMedRow(idx, 'duration', e.target.value)}
                                size="small"
                                sx={{ flex: 1.5, minWidth: 130 }}
                                placeholder="e.g., 5 days"
                            />
                            <IconButton
                                onClick={() => removeMedRow(idx)}
                                disabled={presData.medicineRows.length === 1}
                                color="error"
                                size="small"
                            >
                                <DeleteIcon fontSize="small" />
                            </IconButton>
                        </Box>
                    ))}

                    <Button
                        startIcon={<AddIcon />}
                        onClick={addMedRow}
                        size="small"
                        sx={{ mb: 2, textTransform: 'none' }}
                    >
                        Add Another Medicine
                    </Button>

                    <TextField
                        fullWidth
                        label="Instructions"
                        value={presData.instructions}
                        onChange={(e) => setPresData({ ...presData, instructions: e.target.value })}
                        margin="dense"
                        multiline
                        rows={2}
                        placeholder="e.g., Take after meals, drink plenty of water, avoid alcohol"
                    />
                    <TextField
                        fullWidth
                        label="Additional Notes"
                        value={presData.notes}
                        onChange={(e) => setPresData({ ...presData, notes: e.target.value })}
                        margin="dense"
                        multiline
                        rows={2}
                        placeholder="Follow-up in 7 days, do not stop medication without consulting doctor, etc."
                    />
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button onClick={() => setShowPresBox(false)} disabled={presLoad}>
                        Cancel
                    </Button>
                    <Button
                        onClick={savePres}
                        variant="contained"
                        disabled={presLoad}
                    >
                        {presLoad ? <CircularProgress size={20} color="inherit" /> : 'Save Prescription'}
                    </Button>
                </DialogActions>
            </Dialog>

            <Dialog open={showRepBox} onClose={() => setShowRepBox(false)} maxWidth="sm" fullWidth>
                <DialogTitle>
                    Add Report
                    {pickAppt?.patientName && (
                        <Typography variant="body2" color="text.secondary">
                            Patient: {pickAppt.patientName}
                        </Typography>
                    )}
                </DialogTitle>
                <DialogContent dividers>
                    {repNote.text && (
                        <Alert severity={repNote.type || 'info'} sx={{ mb: 2 }}>
                            {repNote.text}
                        </Alert>
                    )}
                    <TextField
                        fullWidth
                        label="Diagnosis *"
                        value={repData.diagnosis}
                        onChange={(e) => setRepData({ ...repData, diagnosis: e.target.value })}
                        margin="dense"
                        placeholder="e.g., Viral Fever"
                    />
                    <TextField
                        fullWidth
                        label="Test Recommended"
                        value={repData.testRecommended}
                        onChange={(e) => setRepData({ ...repData, testRecommended: e.target.value })}
                        margin="dense"
                        multiline
                        rows={2}
                        placeholder="e.g., Blood Test"
                    />
                    <TextField
                        fullWidth
                        label="Remarks"
                        value={repData.remarks}
                        onChange={(e) => setRepData({ ...repData, remarks: e.target.value })}
                        margin="dense"
                        multiline
                        rows={2}
                        placeholder="e.g., Rest for 3 days"
                    />
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button onClick={() => setShowRepBox(false)} disabled={repLoad}>
                        Cancel
                    </Button>
                    <Button
                        onClick={saveRep}
                        variant="contained"
                        disabled={repLoad}
                    >
                        {repLoad ? <CircularProgress size={20} color="inherit" /> : 'Save Report'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    )
}
