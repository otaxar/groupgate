import React from "react";
import heroLoginImg from "./hero-login.jpg";
import heroSignupImg from "./hero-signup.jpg";

export const AuthHeroIllustration = ({ mode }) => {
  const isSignup = mode === "signup";
  const bannerImg = isSignup ? heroSignupImg : heroLoginImg;

  return (
    <div style={{
      position: "relative", width: "100%", maxWidth: "720px", margin: "16px auto 28px auto",
      borderRadius: "12px", overflow: "hidden", boxShadow: "0 10px 25px rgba(15, 23, 42, 0.18)"
    }}>
      <img src={bannerImg} alt={isSignup ? "Join a project team" : "Welcome back"} style={{ width: "100%", height: "250px", objectFit: "cover", display: "block" }} />
      <div style={{
        position: "absolute", inset: 0,
        background: "linear-gradient(to top, rgba(15, 23, 42, 0.85) 0%, rgba(15, 23, 42, 0.25) 60%, rgba(15, 23, 42, 0.05) 100%)",
        display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: "24px 28px", textAlign: "left", color: "#ffffff"
      }}>
        <h2 style={{ margin: "0 0 6px 0", fontSize: "24px", fontWeight: "700", color: "#ffffff" }}>
          {isSignup ? "Build Your Project Dream Team" : "Welcome Back to GroupGate"}
        </h2>
        <p style={{ margin: 0, fontSize: "14px", color: "#e2e8f0", maxWidth: "560px" }}>
          {isSignup
            ? "Showcase your courses, connect with skilled teammates, and build verified project ratings."
            : "Manage your project groups, review teammate invitations, and track verified peer feedback."}
        </p>
      </div>
    </div>
  );
};

export const EmptyGroupsIllustration = ({ title }) => (
  <div style={{ textAlign: "center", padding: "24px 16px", background: "#f8fafc", borderRadius: "8px", border: "1px dashed #cbd5e1", marginBottom: "12px" }}>
    <div style={{ color: "#475569", fontWeight: "600" }}>{title}</div>
  </div>
);

export const EmptyUsersIllustration = () => (
  <div style={{ textAlign: "center", padding: "28px 16px", background: "#f8fafc", borderRadius: "8px", border: "1px dashed #cbd5e1" }}>
    <div style={{ color: "#475569", fontWeight: "600" }}>No matching teammates found for this course filter</div>
  </div>
);

export const EmptyInvitesIllustration = ({ label }) => (
  <div style={{ textAlign: "center", padding: "24px 16px", background: "#f8fafc", borderRadius: "8px", border: "1px dashed #cbd5e1", marginTop: "8px" }}>
    <div style={{ color: "#64748b", fontSize: "13px" }}>{label}</div>
  </div>
);
