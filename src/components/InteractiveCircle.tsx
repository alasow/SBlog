"use client";

import { useState, useEffect } from "react";

export default function InteractiveCircle() {
  // Controlled states
  const [radius, setRadius] = useState(50); // in chosen unit
  const [circumference, setCircumference] = useState(2 * Math.PI * 50);
  const [piValue, setPiValue] = useState(Math.PI);
  const [unit, setUnit] = useState("px");

  // Sync radius and circumference when one changes
  // To avoid infinite loops, track last changed input
  const [lastChanged, setLastChanged] = useState<"radius" | "circumference">("radius");

  // Update circumference if radius changed
  useEffect(() => {
    if (lastChanged === "radius") {
      setCircumference(2 * piValue * radius);
    }
  }, [radius, piValue, lastChanged]);

  // Update radius if circumference changed
  useEffect(() => {
    if (lastChanged === "circumference") {
      setRadius(circumference / (2 * piValue));
    }
  }, [circumference, piValue, lastChanged]);

  // Calculations
  const area = piValue * radius * radius;
  const diameter = radius * 2;

  // Handlers
  function onRadiusChange(value: number) {
    setLastChanged("radius");
    setRadius(value > 0 ? value : 0);
  }
  function onCircumferenceChange(value: number) {
    setLastChanged("circumference");
    setCircumference(value > 0 ? value : 0);
  }

  return (
    <div
      style={{
        maxWidth: 460,
        margin: "auto",
        fontFamily: "Arial, sans-serif",
        textAlign: "center",
        padding: 20,
      }}
    >
      <h2>Interactive Circle Practice</h2>

      {/* Circle SVG with labels */}
      <svg
        width={radius * 2 + 80}
        height={radius * 2 + 80}
        style={{ margin: "20px 0" }}
      >
        <circle
          cx={radius + 40}
          cy={radius + 40}
          r={radius}
          stroke="#0caadc"
          strokeWidth={3}
          fill="#d0f0fd"
        />
        {/* Radius line */}
        <line
          x1={radius + 40}
          y1={radius + 40}
          x2={radius + 40}
          y2={40}
          stroke="#ff6347"
          strokeWidth={2}
        />
        {/* Radius label */}
        <text
          x={radius + 45}
          y={radius / 2 + 40}
          fill="#ff6347"
          fontSize="14"
          fontWeight="bold"
        >
          Radius (r)
        </text>
        {/* Diameter line */}
        <line
          x1={40}
          y1={radius + 40}
          x2={radius * 2 + 40}
          y2={radius + 40}
          stroke="#228b22"
          strokeWidth={2}
        />
        {/* Diameter label */}
        <text
          x={radius}
          y={radius + 60}
          fill="#228b22"
          fontSize="14"
          fontWeight="bold"
          textAnchor="middle"
        >
          Diameter (d)
        </text>
        {/* Circumference label (on top circle) */}
        <text
          x={radius + 40}
          y={20}
          fill="#0caadc"
          fontSize="14"
          fontWeight="bold"
          textAnchor="middle"
        >
          Circumference (C)
        </text>
        {/* Area label inside circle */}
        <text
          x={radius + 40}
          y={radius + 45}
          fill="#555"
          fontSize="14"
          fontWeight="bold"
          textAnchor="middle"
        >
          Area (A)
        </text>
      </svg>

      {/* Inputs */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 16,
          maxWidth: 400,
          margin: "auto",
          textAlign: "left",
        }}
      >
        {/* Radius input */}
        <label>
          Radius (r) [{unit}]:
          <input
            type="number"
            value={radius.toFixed(2)}
            min={0.01}
            step={0.01}
            onChange={(e) => onRadiusChange(parseFloat(e.target.value))}
            style={{ width: "100%", padding: "6px", marginTop: "4px" }}
          />
        </label>

        {/* Circumference input */}
        <label>
          Circumference (C) [{unit}]:
          <input
            type="number"
            value={circumference.toFixed(2)}
            min={0.01}
            step={0.01}
            onChange={(e) => onCircumferenceChange(parseFloat(e.target.value))}
            style={{ width: "100%", padding: "6px", marginTop: "4px" }}
          />
        </label>

        {/* Pi selection */}
        <label>
          Select π (Pi) value:
          <select
            value={piValue}
            onChange={(e) => setPiValue(Number(e.target.value))}
            style={{ marginLeft: 8, marginTop: 4 }}
          >
            <option value={3.14}>3.14 (Approximate)</option>
            <option value={3.1416}>3.1416 (Common)</option>
            <option value={Math.PI}>Math.PI (Full)</option>
          </select>
        </label>

        {/* Unit selection */}
        <label>
          Select radius unit:
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            style={{ marginLeft: 8, marginTop: 4 }}
          >
            <option value="px">Pixels (px)</option>
            <option value="cm">Centimeters (cm)</option>
            <option value="m">Meters (m)</option>
          </select>
        </label>
      </div>

      {/* Area */}
      <div
        style={{
          textAlign: "left",
          background: "#f9f9f9",
          padding: "12px",
          borderRadius: "8px",
          boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
          marginTop: 20,
          fontSize: "1rem",
          maxWidth: 400,
          marginLeft: "auto",
          marginRight: "auto",
        }}
      >
        <p>
          <strong>Diameter (Dhexroor):</strong> {diameter.toFixed(2)} {unit}
        </p>
        <p>
          <strong>Area (Aagga):</strong>{" "}
          <code>A = π × r²</code>
          <br />
          = {piValue.toFixed(4)} × {radius.toFixed(2)}² = {area.toFixed(2)}{" "}
          {unit}²
        </p>
      </div>

      {/* Tips with Somali translation */}
      <div
        style={{
          marginTop: 24,
          background: "#d0f0fd",
          borderLeft: "4px solid #0caadc",
          padding: 12,
          borderRadius: 6,
          fontSize: "0.9rem",
          color: "#0a3f5a",
          textAlign: "left",
          maxWidth: 400,
          marginLeft: "auto",
          marginRight: "auto",
        }}
      >
        <strong>Tip / Talo:</strong>
        <ul style={{ marginTop: 8, paddingLeft: 20 }}>
          <li>
            <strong>Radius (r):</strong> Masaafada u dhaxaysa bartamaha gooba iyo
            meel kasta oo ku taal geeska gooba.
          </li>
          <li>
            <strong>Diameter (d):</strong> Masaafada u dhaxaysa laba dhibcood oo
            geeska gooba oo dhaafaya bartamaha.
          </li>
          <li>
            <strong>Circumference (C):</strong> Dhererka wareegga dibadda ee
            gooba.
          </li>
          <li>
            <strong>Area (A):</strong> Aagga gudaha gooba.
          </li>
        </ul>
      </div>
    </div>
  );
}
