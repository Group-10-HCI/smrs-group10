import { useEffect, useState } from "react";
import { PageHeading, StatCard } from "../components/UI";
import {
  Users,
  BookOpen,
  ClipboardList,
  CalendarDays,
  CheckCircle,
  XCircle,
} from "lucide-react";
import api from "../api/axios";

export default function AdminDashboard({ onManage }) {
  const [stats, setStats] = useState(null);
  const [pending, setPending] = useState([]);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await api.get("/dashboard/admin");
        setStats(res.data.data);

        const pendingRes = await api.get("/registrations/pending");
        setPending(pendingRes.data.data);
      } catch (err) {
        console.error(err);
      }
    }
    fetchData();
  }, []);

  async function handleApprove(id) {
    try {
      await api.patch(`/registrations/${id}/approve`);
      notify("Registration approved successfully.");
      fetchData(); // Refresh the list
    } catch (err) {
      notify(
        `Error: ${err.response?.data?.message || "Failed to approve"}`,
        "error",
      );
    }
  }

  async function handleReject(id) {
    // Using prompt for a quick reason, but a modal is better if you have time
    const reason = window.prompt("Enter rejection reason:");
    if (!reason) return;

    try {
      await api.patch(`/registrations/${id}/reject`, { reason });
      notify("Registration rejected.");
      fetchData(); // Refresh the list
    } catch (err) {
      notify(
        `Error: ${err.response?.data?.message || "Failed to reject"}`,
        "error",
      );
    }
  }

  if (!stats) return <p>Loading admin stats...</p>;

  return (
    <>
      <PageHeading
        eyebrow="ADMINISTRATION"
        title="Admin overview"
        subtitle="Monitor course registration and manage the academic catalogue."
        action={
          <button className="primary-btn" onClick={onManage}>
            Manage Courses
          </button>
        }
      />
      <div className="stats-grid">
        <StatCard
          icon={Users}
          label="Student accounts"
          value={stats.totalStudents}
          detail="Total registered"
        />
        <StatCard
          icon={BookOpen}
          label="Available courses"
          value={stats.totalCourses}
          detail="In the catalogue"
        />
        <StatCard
          icon={ClipboardList}
          label="Pending Regs"
          value={stats.pendingRegistrations}
          detail="Awaiting review"
        />
      </div>
      <div className="content-grid">
        <section className="panel period-panel">
          <div className="panel-heading">
            <div>
              <h2>Registration period</h2>
              <p>Current active period.</p>
            </div>
            <CalendarDays size={21} />
          </div>
          <span
            className={`large-status ${stats.activePeriod ? "open" : "closed"}`}
          >
            {stats.activePeriod ? "Open" : "Closed"}
          </span>
          {stats.activePeriod && (
            <>
              <p className="muted">
                {stats.activePeriod.academicYear} · Semester{" "}
                {stats.activePeriod.semester}
              </p>
              <p className="muted">
                Closes:{" "}
                {new Date(stats.activePeriod.closes).toLocaleDateString()}
              </p>
            </>
          )}
        </section>
      </div>
      <br />
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Pending Registrations</h2>
            <p>Review and approve/reject student course selections.</p>
          </div>
        </div>

        {pending.length === 0 ? (
          <p className="muted">No pending registrations right now.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Courses</th>
                  <th>Total Credits</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pending.map((reg) => (
                  <tr key={reg._id}>
                    <td>
                      <strong>
                        {reg.student?.firstName} {reg.student?.lastName}
                      </strong>
                      <small className="table-sub">{reg.student?.email}</small>
                    </td>
                    <td>{reg.courses.map((c) => c.course.code).join(", ")}</td>
                    <td>{reg.totalCredits}</td>
                    <td>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button
                          onClick={() => handleApprove(reg._id)}
                          style={{
                            background: "#ECFDF3",
                            color: "#067647",
                            border: "1px solid #067647",
                            padding: "6px 12px",
                            borderRadius: "6px",
                            display: "flex",
                            alignItems: "center",
                            gap: "4px",
                            cursor: "pointer",
                          }}
                        >
                          <CheckCircle size={16} /> Approve
                        </button>
                        <button
                          onClick={() => handleReject(reg._id)}
                          style={{
                            background: "#FEF3F2",
                            color: "#B42318",
                            border: "1px solid #B42318",
                            padding: "6px 12px",
                            borderRadius: "6px",
                            display: "flex",
                            alignItems: "center",
                            gap: "4px",
                            cursor: "pointer",
                          }}
                        >
                          <XCircle size={16} /> Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
