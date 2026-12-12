import { useState, useEffect } from "react";
import { PageHeading, ConfirmModal } from "../components/UI";
import { Search, User, X } from "lucide-react";
import api from "../api/axios";

export default function StudentsPage({ notify }) {
  const [students, setStudents] = useState([]);
  const [programmes, setProgrammes] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedProg, setSelectedProg] = useState({});
  const [viewStudent, setViewStudent] = useState(null); // For the details modal

  async function fetchData() {
    try {
      const sRes = await api.get("/admin/students");
      setStudents(sRes.data.data);
      const pRes = await api.get("/programmes/viewProgrammes");
      setProgrammes(pRes.data.data);
    } catch (err) {
      notify("Failed to load student data", "error");
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  async function assign(studentId) {
    const programmeId = selectedProg[studentId];
    if (!programmeId)
      return notify("Please select a programme first.", "error");

    try {
      await api.post("/admin/assignProgramme", { studentId, programmeId });
      notify("Success: Programme assigned successfully.");
      setSelectedProg({ ...selectedProg, [studentId]: "" }); // Reset dropdown
      fetchData();
    } catch (err) {
      notify(
        `Error: ${err.response?.data?.message || "Failed to assign"}`,
        "error",
      );
    }
  }

  // Clean up the "undefined" bug and handle search filtering
  const cleanName = (name) =>
    name
      ? name.replace("undefined", "").replace("null", "").trim()
      : "Unknown Student";

  const filteredStudents = students.filter(
    (s) =>
      cleanName(s.name).toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase()),
  );

  const unassignedStudents = filteredStudents.filter(
    (s) => s.programme === "Not Assigned",
  );
  const assignedStudents = filteredStudents.filter(
    (s) => s.programme !== "Not Assigned",
  );

  return (
    <>
      <PageHeading
        eyebrow="STUDENT RECORDS"
        title="Students"
        subtitle="Search records and assign programmes."
      />

      {/* Search Bar */}
      <div className="panel" style={{ marginBottom: "20px", padding: "16px" }}>
        <div className="search-input-wrap">
          <Search size={19} />
          <input
            aria-label="Search students"
            placeholder="Search by student name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Table 1: Unassigned Students */}
      <section className="panel" style={{ marginBottom: "24px" }}>
        <div className="panel-heading">
          <div>
            <h2>Awaiting Programme Assignment</h2>
            <p>Students who have not yet been assigned a degree.</p>
          </div>
          <span className="count-pill">
            {unassignedStudents.length} pending
          </span>
        </div>

        {unassignedStudents.length === 0 ? (
          <p className="muted">
            All students have been assigned a programme! 🎉
          </p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Email</th>
                  <th>Assign Programme</th>
                </tr>
              </thead>
              <tbody>
                {unassignedStudents.map((s) => (
                  <tr key={s._id}>
                    <td>
                      <button
                        className="student-link"
                        onClick={() => setViewStudent(s)}
                      >
                        {cleanName(s.name)}
                      </button>
                    </td>
                    <td>{s.email}</td>
                    <td>
                      <div style={{ display: "flex", gap: "10px" }}>
                        <select
                          aria-label={`Select programme for ${cleanName(s.name)}`}
                          onChange={(e) =>
                            setSelectedProg({
                              ...selectedProg,
                              [s._id]: e.target.value,
                            })
                          }
                          value={selectedProg[s._id] || ""}
                          style={{ minWidth: "150px" }}
                        >
                          <option value="">Select...</option>
                          {programmes.map((p) => (
                            <option key={p._id} value={p._id}>
                              {p.name}
                            </option>
                          ))}
                        </select>
                        <button
                          className="primary-btn"
                          style={{ minHeight: "36px", padding: "0 12px" }}
                          onClick={() => assign(s._id)}
                        >
                          Assign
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

      {/* Table 2: Assigned Students */}
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Enrolled Students</h2>
            <p>Students who are actively assigned to a programme.</p>
          </div>
          <span className="count-pill">{assignedStudents.length} enrolled</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Email</th>
                <th>Programme</th>
              </tr>
            </thead>
            <tbody>
              {assignedStudents.map((s) => (
                <tr key={s._id}>
                  <td>
                    <button
                      className="student-link"
                      onClick={() => setViewStudent(s)}
                    >
                      {cleanName(s.name)}
                    </button>
                  </td>
                  <td>{s.email}</td>
                  <td>
                    <span className="text-success" style={{ fontWeight: 600 }}>
                      {s.programme}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Student Details Modal */}
      {viewStudent && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-content">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "16px",
              }}
            >
              <h2 style={{ margin: 0 }}>Student Profile</h2>
              <button
                onClick={() => setViewStudent(null)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  minHeight: "auto",
                }}
                aria-label="Close"
              >
                <X size={24} />
              </button>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "16px",
                marginBottom: "24px",
              }}
            >
              <div
                className="profile-avatar"
                style={{
                  width: "64px",
                  height: "64px",
                  fontSize: "24px",
                  margin: 0,
                }}
              >
                {cleanName(viewStudent.name).charAt(0)}
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: "20px" }}>
                  {cleanName(viewStudent.name)}
                </h3>
                <p className="muted" style={{ margin: "4px 0 0 0" }}>
                  {viewStudent.email}
                </p>
              </div>
            </div>

            <div className="detail-line">
              <span>Student ID</span>
              <strong>{viewStudent._id}</strong>
            </div>
            <div className="detail-line">
              <span>Current Programme</span>
              <strong>{viewStudent.programme}</strong>
            </div>

            <div className="modal-actions" style={{ marginTop: "24px" }}>
              <button
                className="primary-btn"
                onClick={() => setViewStudent(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
