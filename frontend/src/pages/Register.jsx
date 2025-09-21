import React, { useState } from "react";
import axios from "axios";
import "../css/Register.css"; // Import external CSS

const Register = () => {
  const [form, setForm] = useState({ name: "", email: "", department: "" });
  // const [qrCode, setQrCode] = useState(null);
  const [role, setRole] = useState("organiser");

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    // try {
    //   const res = await axios.post(
    //     "http://localhost:5000/api/attendees/register",
    //     form
    //   );
    //   setQrCode(res.data.qrCode);
    // } catch (error) {
    //   console.error("Error registering attendee:", error);
    // }
    setForm({ name: "", email: "", department: "" });
  };

  return (
    <div className="register-container">
      <div className="form-card">
        <h2>Register Attendance</h2>

        <div className="tab-container">
          <button
            type="button"
            className={`tab-btn ${role === "organiser" ? "active" : ""}`}
            onClick={() => setRole("organiser")}
          >
            Organiser
          </button>
          <button
            type="button"
            className={`tab-btn ${role === "participant" ? "active" : ""}`}
            onClick={() => setRole("participant")}
          >
            Participant
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <input
            name="name"
            placeholder="Name"
            value={form.name}
            onChange={handleChange}
            required
          />
          <input
            name="email"
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
          />
          <input
            name="department"
            placeholder="Department"
            value={form.department}
            onChange={handleChange}
            required
          />
          <button type="submit">Register</button>
        </form>

        {/* {qrCode && (
          <div className="qr-section">
            <h3>Your QR Code</h3>
            <img src={qrCode} alt="QR Code" />
          </div>
        )} */}
      </div>
    </div>
  );
};

export default Register;
