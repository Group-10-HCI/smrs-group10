import { useEffect, useState } from "react";
import { Search, Plus, CheckCircle2, X, BookDown } from "lucide-react";
import { PageHeading } from "../components/UI";
import api from "../api/axios";

export default function CourseSearch({
  registration,
  onAdd,
  activePeriod,
  notify,
}) {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Cart State
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);

  useEffect(() => {
    async function fetchCourses() {
      try {
        const res = await api.get("/courses/viewCourses");
        const mapped = res.data.data.map((c) => ({
          _id: c._id,
          code: c.code,
          title: c.name,
          department: c.department,
          credits: c.creditHours,
          description: c.description,
        }));
        setCourses(mapped);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchCourses();
  }, []);

  const filtered = courses.filter(
    (c) =>
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.code.toLowerCase().includes(search.toLowerCase()),
  );

  const registeredIds = registration?.courses.map((c) => c.course._id) || [];
  const cartIds = cart.map((c) => c._id);
  const totalCartCredits = cart.reduce((sum, c) => sum + c.credits, 0);

  function toggleCart(course) {
    if (cartIds.includes(course._id)) {
      setCart(cart.filter((c) => c._id !== course._id));
    } else {
      if (totalCartCredits + course.credits > 21) {
        return notify(
          "Error: You cannot exceed 21 credits in one semester.",
          "error",
        );
      }
      setCart([...cart, course]);
    }
  }

  async function submitCart() {
    if (totalCartCredits < 12) {
      return notify(
        "Error: You must register for at least 12 credits.",
        "error",
      );
    }
    try {
      await onAdd(cart.map((c) => c._id)); // Sends array of IDs to App.jsx
      setCart([]);
      setShowCart(false);
    } catch (err) {
      // Error handled in App.jsx
    }
  }

  const isMissingProgramme = courses.length === 0 && !search && activePeriod;

  return (
    <>
      <PageHeading
        eyebrow="COURSE CATALOGUE"
        title="Find your next course"
        subtitle="Search available courses and add them to your semester registration."
      />

      {/* Search Bar & Cart Button */}
      <div className="panel search-panel" style={{ marginBottom: "20px" }}>
        <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
          <div className="search-input-wrap" style={{ flex: 1 }}>
            <Search size={19} />
            <input
              aria-label="Search courses"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by course name or code..."
            />
          </div>
          <button
            className="primary-btn"
            onClick={() => setShowCart(true)}
            style={{ display: "flex", gap: "8px" }}
          >
            <BookDown size={18} />
            Course List ({totalCartCredits} credits)
          </button>
        </div>
      </div>

      {loading ? (
        <p>Loading courses...</p>
      ) : (
        <>
          {isMissingProgramme ? (
            <div
              className="empty-state"
              style={{
                background: "#FEF3F2",
                border: "1px solid #B42318",
                padding: "30px",
              }}
            >
              <strong style={{ color: "#B42318", fontSize: "20px" }}>
                Programme Not Assigned
              </strong>
              <p style={{ color: "#B42318" }}>
                You cannot register for courses yet because an Administrator
                hasn't assigned you to a programme. Please contact the academic
                office.
              </p>
            </div>
          ) : (
            <div className="catalog-grid">
              {filtered.map((c) => {
                const isRegistered = registeredIds.includes(c._id);
                const isInCart = cartIds.includes(c._id);

                return (
                  <article className="catalog-card" key={c._id}>
                    <div className="catalog-top">
                      <span className="course-code">{c.code}</span>
                    </div>
                    <h3>{c.title}</h3>
                    <p>{c.description}</p>
                    <div className="catalog-meta">
                      <span>{c.department}</span>
                      <span>{c.credits} credits</span>
                    </div>
                    <button
                      className={
                        isRegistered || isInCart
                          ? "secondary-btn full-btn"
                          : "primary-btn full-btn"
                      }
                      disabled={isRegistered || !activePeriod}
                      onClick={() => toggleCart(c)}
                    >
                      {!activePeriod ? (
                        "Registration Closed"
                      ) : isRegistered ? (
                        <>
                          <CheckCircle2 size={17} /> Already registered
                        </>
                      ) : isInCart ? (
                        <>
                          <X size={17} /> Remove from Course List
                        </>
                      ) : (
                        <>
                          <Plus size={17} /> Add to Course List
                        </>
                      )}
                    </button>
                  </article>
                );
              })}
            </div>
          )}

          {/* Cart Modal */}
          {showCart && (
            <div className="modal-overlay" role="dialog" aria-modal="true">
              <div className="modal-content" style={{ maxWidth: "600px" }}>
                <h2>Review Your Registration</h2>
                <p className="muted">
                  You have selected {totalCartCredits} credits. You need between
                  12 and 21 credits to submit.
                </p>

                <div
                  style={{
                    margin: "20px 0",
                    maxHeight: "300px",
                    overflowY: "auto",
                  }}
                >
                  {cart.length === 0 ? (
                    <p>Your cart is empty.</p>
                  ) : (
                    cart.map((c) => (
                      <div key={c._id} className="course-row">
                        <div className="course-code">{c.code}</div>
                        <div className="course-info">
                          <strong>{c.title}</strong>
                          <span>{c.credits} credits</span>
                        </div>
                        <button
                          className="text-danger"
                          onClick={() => toggleCart(c)}
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <div className="modal-actions">
                  <button
                    className="secondary-btn"
                    onClick={() => setShowCart(false)}
                  >
                    Keep Searching
                  </button>
                  <button
                    className="primary-btn"
                    style={{ marginLeft: "10px" }}
                    onClick={submitCart}
                    disabled={totalCartCredits < 12 || totalCartCredits > 21}
                  >
                    Submit Registration
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}
