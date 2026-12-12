import { useEffect, useState } from "react";
import { PageHeading, StatCard } from "../components/UI";
import {
  Users,
  BookOpen,
  ClipboardList,
  CalendarDays,
  CheckCircle,
  XCircle,
  Settings,
} from "lucide-react";
import api from "../api/axios";

export default function AdminDashboard({ onManage, notify }) {
  const [stats, setStats] = useState(null);
  const [pending, setPending] = useState([]);

  // Modal State for creating period
  const [isPeriodModalOpen, setIsPeriodModalOpen] = useState(false);
  const [periodForm, setPeriodForm] = useState({
    academicYear: "2026/2027",
    semester: 1,
    openDate: "",
    closeDate: "",
  });

  async function fetchData() {
    try {
      const statsRes = await api.get("/dashboard/admin");
      setStats(statsRes.data.data);

      const pendingRes = await api.get("/registrations/pending");
      setPending(pendingRes.data.data);
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  async function handleApprove(id) {
    try {
      await api.patch(`/registrations/${id}/approve`);
      notify("Registration approved successfully.");
      fetchData();
    } catch (err) {
      notify(
        `Error: ${err.response?.data?.message || "Failed to approve"}`,
        "error",
      );
    }
  }

  async function handleReject(id) {
    const reason = window.prompt("Enter rejection reason:");
    if (!reason) return;
    try {
      await api.patch(`/registrations/${id}/reject`, { reason });
      notify("Registration rejected.");
      fetchData();
    } catch (err) {
      notify(
        `Error: ${err.response?.data?.message || "Failed to reject"}`,
        "error",
      );
    }
  }

  async function handleCreatePeriod(e) {
    e.preventDefault();
    try {
      // Backend Joi requires dates in ISO format
      const payload = {
        ...periodForm,
        openDate: new Date(periodForm.openDate).toISOString(),
        closeDate: new Date(periodForm.closeDate).toISOString(),
        status: "active",
      };

      console.log(payload);

      const result = await api.post("/periods/createPeriod", payload);
      console.log(result);
      notify("Success: Registration period activated!");
      setIsPeriodModalOpen(false);
      fetchData(); // Refresh stats
    } catch (err) {
      notify(
        `Error: ${err.response?.data?.message || "Failed to create period"}`,
        "error",
      );
    }
  }

  if (!stats) return <p>Loading admin stats...</p>;
  console.log(stats);

  return (
    <>
      <PageHeading
        eyebrow="ADMINISTRATION"
        title="Admin overview"
        subtitle="Monitor and manage student registrations."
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
          value={pending.length}
          detail="Awaiting review"
        />
      </div>

      <div className="content-grid" style={{ marginBottom: "24px" }}>
        <section className="panel period-panel">
          <div className="panel-heading">
            <div>
              <h2>Registration period</h2>
              <p>Control the active window.</p>
            </div>
            <CalendarDays size={21} />
          </div>

          {stats.activePeriod ? (
            <>
              <span className="large-status open">Open</span>
              <p className="muted">
                {stats.activePeriod.academicYear} · Semester{" "}
                {stats.activePeriod.semester}
              </p>
              <p className="muted">
                Closes:{" "}
                {new Date(stats.activePeriod.closes).toLocaleDateString()}
              </p>
            </>
          ) : (
            <>
              <span className="large-status closed">Closed</span>
              <p className="muted">
                There is no active registration period right now.
              </p>
            </>
          )}

          <button
            className="secondary-btn full-btn"
            style={{ marginTop: "16px" }}
            onClick={() => setIsPeriodModalOpen(true)}
          >
            <Settings size={18} /> Set New Period
          </button>
        </section>
      </div>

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
                  <th>Credits</th>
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

      {/* CREATE PERIOD MODAL */}
      {isPeriodModalOpen && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-content">
            <h2>Set Registration Period</h2>
            <p className="muted">
              Create an active window for students to register for courses.
            </p>

            <form onSubmit={handleCreatePeriod}>
              <div className="field">
                <label>Academic Year (e.g., 2026/2027)</label>
                <input
                  required
                  value={periodForm.academicYear}
                  onChange={(e) =>
                    setPeriodForm({
                      ...periodForm,
                      academicYear: e.target.value,
                    })
                  }
                />
              </div>

              <div className="field">
                <label>Semester</label>
                <select
                  value={periodForm.semester}
                  onChange={(e) =>
                    setPeriodForm({
                      ...periodForm,
                      semester: Number(e.target.value),
                    })
                  }
                >
                  <option value={1}>Semester 1</option>
                  <option value={2}>Semester 2</option>
                </select>
              </div>

              <div className="form-grid two-fields">
                <div className="field">
                  <label>Opens On</label>
                  <input
                    type="date"
                    required
                    value={periodForm.openDate}
                    onChange={(e) =>
                      setPeriodForm({ ...periodForm, openDate: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label>Closes On</label>
                  <input
                    type="date"
                    required
                    value={periodForm.closeDate}
                    onChange={(e) =>
                      setPeriodForm({
                        ...periodForm,
                        closeDate: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <div className="modal-actions" style={{ marginTop: "24px" }}>
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => setIsPeriodModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-btn">
                  Activate Period
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
