import { useState, useEffect } from "react";
import { PageHeading } from "../components/UI";
import api from "../api/axios";

export default function StudentsPage({ notify }) {
  const [students, setStudents] = useState([]);
  const [programmes, setProgrammes] = useState([]);
  const [selectedProg, setSelectedProg] = useState({}); // Tracks selected dropdown per student

  useEffect(() => {
    async function fetchData() {
      const sRes = await api.get("/admin/students");
      setStudents(sRes.data.data);
      const pRes = await api.get("/programmes/viewProgrammes");
      setProgrammes(pRes.data.data);
    }
    fetchData();
  }, []);

  async function assign(studentId) {
    const programmeId = selectedProg[studentId];
    if (!programmeId)
      return notify("Please select a programme first.", "error");

    try {
      await api.post("/admin/assignProgramme", { studentId, programmeId });
      notify("Programme assigned successfully.");
      // Refresh list
      const sRes = await api.get("/admin/students");
      setStudents(sRes.data.data);
    } catch (err) {
      notify(
        `Error: ${err.response?.data?.message || "Failed to assign"}`,
        "error",
      );
    }
  }

  return (
    <>
      <PageHeading
        eyebrow="STUDENT RECORDS"
        title="Students"
        subtitle="View records and assign programmes."
      />
      <section className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Email</th>
                <th>Current Programme</th>
                <th>Assign Programme</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s._id}>
                  <td>
                    <strong>{s.name}</strong>
                  </td>
                  <td>{s.email}</td>
                  <td>{s.programme}</td>
                  <td>
                    <div style={{ display: "flex", gap: "10px" }}>
                      <select
                        aria-label={`Select programme for ${s.name}`}
                        onChange={(e) =>
                          setSelectedProg({
                            ...selectedProg,
                            [s._id]: e.target.value,
                          })
                        }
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
                        style={{ minHeight: "36px" }}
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
      </section>
    </>
  );
}
