import React from "react";
import {
  Facebook,
  Instagram,
  Twitter,
  Github,
  Youtube,
  Mail,
  Phone,
} from "lucide-react";

export default function FooterMinimal() {
  const social = [
    { icon: Facebook, href: "#" },
    { icon: Instagram, href: "#" },
    { icon: Twitter, href: "#" },
    { icon: Github, href: "#" },
    { icon: Youtube, href: "#" },
  ];

  const productLinks = ["Overview", "Features", "Pricing", "Documentation"];
  const companyLinks = ["About", "Team", "Careers", "Contact"];
  const legalLinks = ["Privacy", "Terms", "Cookies"];

  return (
    <footer
      style={{
        background: "#0d0d0f",
        color: "#d1d1d1",
        padding: "80px 40px 30px",
        fontFamily: "Inter, sans-serif",
      }}
    >
      {/* GRID CONTAINER */}
      <div
        style={{
          maxWidth: "1250px",
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "50px",
        }}
      >
        {/* BRAND SECTION */}
        <div>
          <h2
            style={{
              margin: 0,
              fontSize: "34px",
              color: "#fff",
              fontWeight: "800",
              letterSpacing: "-0.5px",
            }}
          >
            ManoVritti
          </h2>
          <p style={{ marginTop: "12px", lineHeight: "1.6", opacity: 0.7 }}>
            Emotion AI that understands and transforms human experience.
          </p>

          <div style={{ marginTop: "22px", display: "flex", gap: "14px" }}>
            {social.map((s, i) => {
              const Icon = s.icon;
              return (
                <div
                  key={i}
                  onClick={() => window.open(s.href)}
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "8px",
                    background: "#1d1d22",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    transition: "0.25s",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "#27272d")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "#1d1d22")
                  }
                >
                  <Icon size={20} color="#d1d1d1" />
                </div>
              );
            })}
          </div>
        </div>

        {/* PRODUCT LINKS */}
        <div>
          <h4
            style={{
              color: "#ffffff",
              fontSize: "15px",
              textTransform: "uppercase",
              letterSpacing: "1px",
              marginBottom: "18px",
              fontWeight: "600",
            }}
          >
            Product
          </h4>
          {productLinks.map((item) => (
            <p
              key={item}
              style={{
                margin: "10px 0",
                cursor: "pointer",
                transition: "0.25s",
              }}
              onMouseEnter={(e) => (e.target.style.color = "#fff")}
              onMouseLeave={(e) => (e.target.style.color = "#d1d1d1")}
            >
              {item}
            </p>
          ))}
        </div>

        {/* COMPANY LINKS */}
        <div>
          <h4
            style={{
              color: "#ffffff",
              fontSize: "15px",
              textTransform: "uppercase",
              letterSpacing: "1px",
              marginBottom: "18px",
              fontWeight: "600",
            }}
          >
            Company
          </h4>
          {companyLinks.map((item) => (
            <p
              key={item}
              style={{
                margin: "10px 0",
                cursor: "pointer",
                transition: "0.25s",
              }}
              onMouseEnter={(e) => (e.target.style.color = "#fff")}
              onMouseLeave={(e) => (e.target.style.color = "#d1d1d1")}
            >
              {item}
            </p>
          ))}
        </div>

        {/* CONTACT */}
        <div>
          <h4
            style={{
              color: "#ffffff",
              fontSize: "15px",
              textTransform: "uppercase",
              letterSpacing: "1px",
              marginBottom: "18px",
              fontWeight: "600",
            }}
          >
            Contact
          </h4>

          <p style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <Mail size={18} /> jhaashishkumar5432@gmail.com
          </p>
          <p style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <Phone size={18} /> 8217087871
          </p>
        </div>
      </div>

      {/* DIVIDER */}
      <div
        style={{
          width: "100%",
          height: "1px",
          background: "#1b1b1f",
          marginTop: "50px",
          marginBottom: "20px",
        }}
      />

      {/* COPYRIGHT */}
      <p
        style={{
          textAlign: "center",
          color: "rgba(255,255,255,0.55)",
          fontSize: "14px",
        }}
      >
        © {new Date().getFullYear()} ManoVritti — All Rights Reserved.
      </p>
    </footer>
  );
}
