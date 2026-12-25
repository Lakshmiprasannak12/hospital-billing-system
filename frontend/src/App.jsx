import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Patients from "./pages/Patients";
import Doctors from "./pages/Doctors";
import Appointments from "./pages/Appointments";
import Treatments from "./pages/Treatments";
import Pharmacy from "./pages/Pharmacy";
import Billing from "./pages/Billing";
import Payments from "./pages/Payments";
import Reports from "./pages/Reports";

import "./App.css";

function App() {

    return (

        <BrowserRouter>

            <Routes>

                {/* Public Route */}

                <Route
                    path="/login"
                    element={<Login />}
                />

                {/* Protected Routes */}

                <Route element={<ProtectedRoute />}>

                    <Route path="/" element={<Layout />}>

                        <Route
                            index
                            element={<Dashboard />}
                        />

                        <Route
                            path="patients"
                            element={<Patients />}
                        />

                        <Route
                            path="doctors"
                            element={<Doctors />}
                        />

                        <Route
                            path="appointments"
                            element={<Appointments />}
                        />

                        <Route
                            path="treatments"
                            element={<Treatments />}
                        />

                        <Route
                            path="pharmacy"
                            element={<Pharmacy />}
                        />

                        <Route
                            path="billing"
                            element={<Billing />}
                        />

                        <Route
                            path="payments"
                            element={<Payments />}
                        />

                        <Route
                            path="reports"
                            element={<Reports />}
                        />

                    </Route>

                </Route>

                {/* Invalid Route */}

                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />

            </Routes>

        </BrowserRouter>

    );

}

export default App;