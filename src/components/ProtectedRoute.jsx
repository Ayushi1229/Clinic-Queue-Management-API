import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, allowedRoles }) {
    const { user: nowUser, loading: pageLoad } = useAuth()

    if (pageLoad) {
        return (
            <div style={{ textAlign: 'center', marginTop: '80px', fontSize: '18px' }}>
                Loading...
            </div>
        )
    }

    if (!nowUser) return <Navigate to="/login" replace />

    if (allowedRoles && !allowedRoles.includes(nowUser.role)) {
        return <Navigate to="/login" replace />
    }

    return children
}
