# Clinic Queue Management Frontend

This project is a frontend for the Clinic Queue Management System built with React and Vite.

## Roles In This Project

- Admin
- Patient
- Doctor
- Receptionist

## Backend Used

- `https://cmsback.sampaarsh.cloud`

## Verified Login Details

The only verified shared login available from the API docs is:

- Email: `enrollment@darshan.ac.in` //here 23010101199@darshan.ac.in
- Password: `password123`

Important note:

- Other users like admin, doctor, receptionist, and patient depend on backend seed data or users created from the Admin page.
- Those extra credentials are not stored in this frontend codebase.


- For Doctor User: 
    Email: doctor1@doc.clinic
    Password: doctor

- For Patient User:
    Email: patient@pat.clinic
    Password: patient

- For Receiptionist User:
    Email: rescept1@res.clinic
    Password: rescept
## Main Features

- Admin can view clinic details, see users, and create users.
- Patient can book appointments and view prescriptions and reports.
- Receptionist can see the queue by date and update queue status.
- Doctor can view queue and add prescriptions and reports.

Note:
If role-specific credentials are not available, first login as Admin and create users from Create User section.


## Routes

- `/login`
- `/admin`
- `/patient`
- `/doctor`
- `/receptionist`

## How To Run

### 1. Install dependencies

```bash
npm install
```

### 2. Start development server

```bash
npm run dev
```

Then open the local URL shown by Vite, usually:

```bash
http://localhost:5173
```

### 3. Build project

```bash
npm run build
```

### 4. Preview production build

```bash
npm run preview
```

## Tech Stack

- React
- Vite
- React Router DOM
- Material UI
- Axios

## Login And Access Flow

- User logs in from the login page.
- JWT token is stored in localStorage.
- User is redirected based on role.
- Protected routes are used to stop unauthorized access.

## Queue Status Flow

Status values used in the system:

- `waiting`
- `in-progress`
- `done`
- `skipped`

Allowed queue transitions:

- `waiting -> in-progress`
- `waiting -> skipped`
- `in-progress -> done`

## Prescription And Report Format

Doctor side sends data in this format:

### Prescription

- `medicines` as array of objects
- `notes`

### Report

- `diagnosis`
- `testRecommended`
- `remarks`

## Important Files

- `src/App.jsx` - app routes
- `src/context/AuthContext.jsx` - auth state and login flow
- `src/components/ProtectedRoute.jsx` - route protection
- `src/pages/Login.jsx` - login page
- `src/pages/AdminDashboard.jsx` - admin page
- `src/pages/PatientDashboard.jsx` - patient page
- `src/pages/DoctorDashboard.jsx` - doctor page
- `src/pages/ReceptionistDashboard.jsx` - receptionist page
- `src/services/api.js` - axios setup and auth header

## Notes

- If login works but data does not load, check backend availability first.
- Some actions depend on backend rules and current appointment status.
- If faculty members need extra role accounts, they should use backend seed accounts or create users from the Admin page.
