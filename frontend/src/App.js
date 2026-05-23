// src/App.js
import React, { useState, useEffect } from "react";
import StudentLogin from "./pages/StudentLogin";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import VotingPage from "./pages/VotingPage";
import "./App.css";

function App() {
  const [student, setStudent] = useState(null);
  const [view, setView] = useState("studentLogin");

  useEffect(() => {
    const token = localStorage.getItem("ttu_token");
    const user = localStorage.getItem("ttu_user");
    const adminToken = localStorage.getItem("ttu_admin_token");

    if (adminToken) {
      setView("adminDashboard");
    } else if (token && user) {
      setStudent(JSON.parse(user));
      setView("voting");
    }
  }, []);

  function handleStudentLogin(user) {
    setStudent(user);
    setView("voting");
  }

  function handleStudentLogout() {
    localStorage.removeItem("ttu_token");
    localStorage.removeItem("ttu_user");
    setStudent(null);
    setView("studentLogin");
  }

  function handleAdminLogin() {
    setView("adminDashboard");
  }

  function handleAdminLogout() {
    localStorage.removeItem("ttu_admin_token");
    setView("studentLogin");
  }

  function goToAdminLogin() {
    setView("adminLogin");
  }

  function goToStudentLogin() {
    setView("studentLogin");
  }

  return (
    <div className="app-root">
      {view === "studentLogin" && (
        <StudentLogin
          onLogin={handleStudentLogin}
          onAdminClick={goToAdminLogin}
        />
      )}
      {view === "voting" && (
        <VotingPage
          student={student}
          onLogout={handleStudentLogout}
          onAdminClick={goToAdminLogin}
        />
      )}
      {view === "adminLogin" && (
        <AdminLogin
          onLogin={handleAdminLogin}
          onBack={goToStudentLogin}
        />
      )}
      {view === "adminDashboard" && (
        <AdminDashboard
          onLogout={handleAdminLogout}
        />
      )}
    </div>
  );
}

export default App;