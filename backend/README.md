# Hospital Billing System

## Project Overview

The Hospital Billing System is a full-stack web application designed to manage hospital operations, patient records, doctor details, appointments, treatments, pharmacy inventory, billing, and payments through a centralized admin dashboard.

## Features

- Admin Login and JWT Authentication
- Patient Management
- Doctor Management
- Appointment Scheduling
- Treatment and Consultation Management
- Pharmacy Inventory Management
- Billing and Invoice Generation
- Invoice Printing and PDF Saving
- Partial and Full Payment Recording
- Dashboard and Reports
- Low Stock and Expired Medicine Alerts
- Protected Routes and Logout
- Responsive User Interface

## Technologies Used

| Frontend | Backend | Database |
|---|---|---|
| React.js | Node.js | MongoDB |
| Bootstrap | Express.js | Mongoose |
| CSS | JWT | |
| Axios | bcryptjs | |
| Recharts | REST APIs | |
| React Router | | |

## Project Structure

```text
hospital-billing-system/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── models/
│   │   ├── middleware/
│   │   └── routes/
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
├── .gitignore
└── README.md
```

## Installation and Setup

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` as a reference. Configure the MongoDB connection string, JWT secret, port, and temporary admin setup key.

```bash
npm run dev
```

Backend URL: http://localhost:5000

Register an admin using the `/api/auth/register` endpoint and the `x-admin-setup-key` header. Remove the temporary setup key and restart the server after successful registration.

### Frontend Setup

```bash
cd frontend
npm install
```

Create a `.env` file:

```env
VITE_BASE_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend URL: http://localhost:5173

## Future Enhancements

- Automatic medicine stock deduction
- Role-Based Access Control
- Online Payment Gateway Integration
- Advanced Security and Audit Logs
- Date-Based Reports
- Email and SMS Notifications

## Disclaimer

This project is developed for educational and portfolio purposes. It uses simulated payment records and is not intended for production healthcare operations or real patient data.

## Developed By

**Kondisetti Lakshmi Prasanna**

JavaScript Full Stack Development Project