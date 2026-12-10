import { useState } from "react";
import { PageHeading } from "../components/UI";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Profile({ profileData, notify, onProfileUpdate }) {
  const { user } = useAuth();

  // Initialize state with existing data or empty strings
  const [form, setForm] = useState({
    dateOfBirth: profileData?.dateOfBirth
      ? profileData.dateOfBirth.split("T")[0]
      : "",
    gender: profileData?.gender || "",
    nationality: profileData?.nationality || "",
    phone: profileData?.phone || "",
    physicalAddress: profileData?.physicalAddress || "",
    nextOfKin: {
      name: profileData?.nextOfKin?.name || "",
      relationship: profileData?.nextOfKin?.relationship || "",
      phone: profileData?.nextOfKin?.phone || "",
    },
  });

  const [loading, setLoading] = useState(false);
  const completion = profileData?.completionPercentage || 0;

  async function save(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put("/profiles/updateProfile", form);
      notify("Success: Profile updated successfully.");

      if (onProfileUpdate) {
        await onProfileUpdate();
      }
    } catch (err) {
      notify(
        `Error: ${err.response?.data?.message || "Failed to update profile"}`,
        "error",
      );
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <p>Loading data...</p>;

  return (
    <>
      <PageHeading
        eyebrow="ACCOUNT SETTINGS"
        title="My profile"
        subtitle="Keep your personal details up to date."
      />

      {/* HCI: Profile Completion Indicator */}
      <div
        className="panel"
        style={{
          marginBottom: "20px",
          background: completion === 100 ? "#ECFDF3" : "#EFF6FF",
          border: `1px solid ${completion === 100 ? "#067647" : "#BFDBFE"}`,
        }}
      >
        <strong>Profile Completion: {completion}%</strong>
        {completion < 100 && (
          <p className="muted" style={{ marginTop: "5px" }}>
            Please complete all fields below to reach 100%.
          </p>
        )}
      </div>

      <form className="panel profile-form" onSubmit={save}>
        <div className="panel-heading">
          <div>
            <h2>Personal & Academic Information</h2>
          </div>
        </div>
        <div className="form-grid">
          <div className="field">
            <label>First Name (Immutable)</label>
            <input value={user.firstname} disabled aria-disabled="true" />
          </div>
          <div className="field">
            <label>Last Name (Immutable)</label>
            <input value={user.lastName || ""} disabled aria-disabled="true" />
          </div>
          <div className="field">
            <label>Email (Immutable)</label>
            <input value={user.email} disabled aria-disabled="true" />
          </div>

          <div className="field">
            <label>Date of Birth</label>
            <input
              type="date"
              value={form.dateOfBirth}
              onChange={(e) =>
                setForm({ ...form, dateOfBirth: e.target.value })
              }
            />
          </div>
          <div className="field">
            <label>Gender</label>
            <select
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
            >
              <option value="">Select...</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="field">
            <label>Nationality</label>
            <input
              value={form.nationality}
              onChange={(e) =>
                setForm({ ...form, nationality: e.target.value })
              }
            />
          </div>
          <div className="field">
            <label>Phone Number</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div className="field" style={{ gridColumn: "span 2" }}>
            <label>Physical Address</label>
            <input
              value={form.physicalAddress}
              onChange={(e) =>
                setForm({ ...form, physicalAddress: e.target.value })
              }
            />
          </div>
        </div>

        <div
          className="panel-heading"
          style={{
            marginTop: "20px",
            borderTop: "1px solid #eee",
            paddingTop: "20px",
          }}
        >
          <div>
            <h2>Next of Kin (Emergency Contact)</h2>
          </div>
        </div>
        <div className="form-grid">
          <div className="field">
            <label>Contact Name</label>
            <input
              value={form.nextOfKin.name}
              onChange={(e) =>
                setForm({
                  ...form,
                  nextOfKin: { ...form.nextOfKin, name: e.target.value },
                })
              }
            />
          </div>
          <div className="field">
            <label>Relationship</label>
            <input
              value={form.nextOfKin.relationship}
              onChange={(e) =>
                setForm({
                  ...form,
                  nextOfKin: {
                    ...form.nextOfKin,
                    relationship: e.target.value,
                  },
                })
              }
            />
          </div>
          <div className="field">
            <label>Contact Phone</label>
            <input
              value={form.nextOfKin.phone}
              onChange={(e) =>
                setForm({
                  ...form,
                  nextOfKin: { ...form.nextOfKin, phone: e.target.value },
                })
              }
            />
          </div>
        </div>

        <div className="form-actions">
          <button className="primary-btn" type="submit" disabled={loading}>
            {loading ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </>
  );
}
