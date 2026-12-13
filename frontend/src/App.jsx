import { useState, useEffect } from "react";
import { useAuth, AuthProvider } from "./context/AuthContext";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import StudentDashboard from "./pages/StudentDashboard";
import CourseSearch from "./pages/CourseSearch";
import MyCourses from "./pages/MyCourses";
import Profile from "./pages/Profile";
import AdminDashboard from "./pages/AdminDashboard";
import ManageCourses from "./pages/ManageCourses";
import StudentsPage from "./pages/StudentsPage";
import api from "./api/axios";
import { Toast, ConfirmModal } from "./components/UI";

function AppContent() {
  const { user, loading } = useAuth();
  const [page, setPage] = useState("dashboard");
  const [message, setMessage] = useState(null);

  // App Data State
  const [registration, setRegistration] = useState(null);
  const [profileData, setProfileData] = useState(null);
  const [activePeriod, setActivePeriod] = useState(null);

  // UI State
  const [showRegister, setShowRegister] = useState(false);
  const [modalConfig, setModalConfig] = useState({ isOpen: false });

  const notify = (text, type = "success") => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 4000);
  };

  async function refreshProfileData() {
    try {
      const profRes = await api.get("/profiles/getProfile");
      setProfileData(profRes.data.data);
    } catch (e) {
      console.error("Failed to refresh profile", e);
    }
  }

  useEffect(() => {
    if (user?.role === "admin" || user?.role === "registration_officer") {
      setPage("admin");
    } else if (user?.role === "student") {
      setPage("dashboard");

      async function fetchData() {
        try {
          const periodRes = await api.get("/periods/active");
          setActivePeriod(periodRes.data.data);

          if (periodRes.data.data) {
            const regRes = await api.get(
              `/registrations/myRegistration?academicYear=${periodRes.data.data.academicYear}&semester=${periodRes.data.data.semester}`,
            );
            setRegistration(regRes.data.data);
          }
        } catch (e) {
          /* No active period or reg yet */
        }

        try {
          const profRes = await api.get("/profiles/me");
          setProfileData(profRes.data.data);
        } catch (e) {
          /* No profile yet */
        }
      }
      fetchData();
    }
  }, [user]);

  console.log(registration);

  async function executeAddCourse(courseIds) {
    if (!activePeriod)
      return notify("Error: Registration is currently closed.", "error");

    try {
      if (!registration) {
        const res = await api.post("/registrations/submit", {
          academicYear: activePeriod.academicYear,
          semester: activePeriod.semester,
          courseIds: courseIds, // <--- New code (array)
        });
        setRegistration(res.data.data);
      } else {
        // If they already have a registration, we'd loop through and add them
        // But for this project, let's assume they don't have one if they are using the cart
        const res = await api.post("/registrations/addCourse", {
          registrationId: registration._id,
          courseId: courseIds[0],
        });
        setRegistration(res.data.data);
      }
      notify("Success: Registration submitted successfully.");
    } catch (err) {
      notify(
        `Error: ${err.response?.data?.message || "Failed to register"}`,
        "error",
      );
    }
  }

  function promptDropCourse(courseId) {
    setModalConfig({
      isOpen: true,
      title: "Drop Course",
      message:
        "Are you sure you want to drop this course? This action cannot be undone.",
      isDestructive: true,
      onConfirm: async () => {
        setModalConfig({ isOpen: false });
        try {
          const res = await api.post("/registrations/dropCourse", {
            registrationId: registration._id,
            courseId,
          });
          setRegistration(res.data.data);
          notify("Success: Course dropped.");
        } catch (err) {
          notify(
            `Error: ${err.response?.data?.message || "Failed to drop course"}`,
            "error",
          );
        }
      },
    });
  }

  if (loading)
    return (
      <div style={{ padding: "50px", textAlign: "center", fontSize: "18px" }}>
        Loading Portal...
      </div>
    );

  // Render Auth Pages if not logged in
  if (!user) {
    return showRegister ? (
      <Register onSwitchToLogin={() => setShowRegister(false)} />
    ) : (
      <Login onSwitchToRegister={() => setShowRegister(true)} />
    );
  }

  const pageTitles = {
    dashboard: "Dashboard",
    search: "Find courses",
    mycourses: "My courses",
    profile: "My profile",
    admin: "Admin overview",
    manage: "Manage courses",
    students: "Students",
  };

  return (
    <>
      <Layout
        page={page}
        setPage={setPage}
        pageTitle={() => pageTitles[page] || "Dashboard"}
      >
        <Toast message={message} onClose={() => setMessage(null)} />

        {/* Modal Injection */}
        <ConfirmModal
          isOpen={modalConfig.isOpen}
          title={modalConfig.title}
          message={modalConfig.message}
          isDestructive={modalConfig.isDestructive}
          onConfirm={modalConfig.onConfirm}
          onCancel={() => setModalConfig({ isOpen: false })}
        />

        {page === "dashboard" && user?.role === "student" && (
          <StudentDashboard
            onSearch={() => setPage("search")}
            registration={registration}
            onDrop={promptDropCourse}
            notify={notify}
          />
        )}

        {page === "search" && (
          <CourseSearch
            registration={registration}
            onAdd={executeAddCourse}
            activePeriod={activePeriod}
          />
        )}
        {page === "mycourses" && (
          <MyCourses registration={registration} onDrop={promptDropCourse} />
        )}
        {page === "profile" && (
          <Profile
            profileData={profileData}
            notify={notify}
            onProfileUpdate={refreshProfileData}
          />
        )}

        {page === "admin" && (
          <AdminDashboard onManage={() => setPage("manage")} notify={notify} />
        )}
        {page === "manage" && <ManageCourses notify={notify} />}
        {page === "students" && <StudentsPage notify={notify} />}
      </Layout>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
