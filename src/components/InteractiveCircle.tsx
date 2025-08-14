"use client";

import { useState, useEffect } from "react";
import { Tip } from "@/components/Tip";

export default function CirclePracticeWithModal() {
  const [isOpen, setIsOpen] = useState(false); // modal state

  // Controlled states
  const [radius, setRadius] = useState("50");
  const [circumference, setCircumference] = useState("314.16");
  const [piValue, setPiValue] = useState(3.1416);
  const [unit, setUnit] = useState("px");
  const [lastChanged, setLastChanged] = useState("radius");

  const radiusNum = parseFloat(radius) || 0;
  const circumferenceNum = parseFloat(circumference) || 0;

  // Update circumference if radius changed
  useEffect(() => {
    if (lastChanged === "radius" && radiusNum > 0) {
      const newCircumference = 2 * piValue * radiusNum;
      setCircumference(newCircumference.toFixed(2));
    }
  }, [radius, piValue, lastChanged]);

  // Update radius if circumference changed
  useEffect(() => {
    if (lastChanged === "circumference" && circumferenceNum > 0) {
      const newRadius = circumferenceNum / (2 * piValue);
      setRadius(newRadius.toFixed(2));
    }
  }, [circumference, piValue, lastChanged]);

  const area = piValue * radiusNum * radiusNum;
  const diameter = radiusNum * 2;

  function onRadiusChange(value: string) {
    setLastChanged("radius");
    setRadius(value);
  }
  function onCircumferenceChange(value: string) {
    setLastChanged("circumference");
    setCircumference(value);
  }

  return (
    <div style={{ textAlign: "center", marginTop: 40 }}>
      <button
        onClick={() => setIsOpen(true)}
        style={{
          background: "#0caadc",
          color: "#fff",
          padding: "10px 20px",
          borderRadius: 6,
          border: "none",
          cursor: "pointer",
          fontSize: 16,
        }}
      >
        Practice
      </button>

      {/* Modal */}
      {isOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0,0,0,0.4)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 9999,
          }}
        >
          <div
            style={{
              background: "#fff",
              padding: 20,
              borderRadius: 10,
              maxWidth: "90%",
              maxHeight: "90%",
              overflowY: "auto",
              textAlign: "center",
            }}
          >
            <h2>Interactive Circle Practice</h2>
            <Tip>Remember to always use keys when rendering lists in React.</Tip>

            {/* Circle SVG */}
            <svg
              width={radiusNum * 2 + 80}
              height={radiusNum * 2 + 80}
              style={{ margin: "20px auto", display: "block" }}
            >
              <circle
                cx={radiusNum + 40}
                cy={radiusNum + 40}
                r={radiusNum}
                stroke="#0caadc"
                strokeWidth={3}
                fill="#d0f0fd"
              />
              {/* Radius line */}
              <line
                x1={radiusNum + 40}
                y1={radiusNum + 40}
                x2={radiusNum + 40}
                y2={40}
                stroke="#ff6347"
                strokeWidth={2}
              />
              {/* Radius label */}
              <text
                x={radiusNum + 45}
                y={radiusNum / 2 + 40}
                fill="#ff6347"
                fontSize="14"
                fontWeight="bold"
              >
                {radiusNum.toFixed(2)}
              </text>
              {/* Diameter line */}
              <line
                x1={40}
                y1={radiusNum + 40}
                x2={radiusNum * 2 + 40}
                y2={radiusNum + 40}
                stroke="#228b22"
                strokeWidth={2}
              />
              {/* Diameter label */}
              <text
                x={radiusNum}
                y={radiusNum + 60}
                fill="#228b22"
                fontSize="14"
                fontWeight="bold"
                textAnchor="middle"
              >
                {diameter.toFixed(2)}
              </text>
              {/* Circumference label */}
              <text
                x={radiusNum + 40}
                y={20}
                fill="#0caadc"
                fontSize="14"
                fontWeight="bold"
                textAnchor="middle"
              >
                {circumferenceNum.toFixed(2)}
              </text>
              {/* Area label */}
              <text
                x={radiusNum + 40}
                y={radiusNum + 45}
                fill="#555"
                fontSize="14"
                fontWeight="bold"
                textAnchor="middle"
              >
                {area.toFixed(2)}
              </text>
            </svg>

            {/* Inputs */}
            <div style={{ maxWidth: 400, margin: "20px auto" }}>
              {/* Radius Input */}
              <div style={{ marginBottom: 16 }}>
                <label
                  htmlFor="radius"
                  style={{ display: "block", marginBottom: 4, fontWeight: "bold" }}
                >
                  Radius (r) [{unit}]:
                </label>
                <input
                  id="radius"
                  type="number"
                  value={radius}
                  min={0.01}
                  step="any"
                  onChange={(e) => onRadiusChange(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "8px",
                    border: "1px solid #ccc",
                    borderRadius: 4,
                  }}
                />
              </div>

              {/* Circumference Input */}
              <div style={{ marginBottom: 16 }}>
                <label
                  htmlFor="circumference"
                  style={{ display: "block", marginBottom: 4, fontWeight: "bold" }}
                >
                  Circumference (C) [{unit}]:
                </label>
                <input
                  id="circumference"
                  type="number"
                  value={circumference}
                  min={0.01}
                  step="any"
                  onChange={(e) => onCircumferenceChange(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "8px",
                    border: "1px solid #ccc",
                    borderRadius: 4,
                  }}
                />
              </div>

              {/* Pi Selection */}
              <div style={{ marginBottom: 16 }}>
                <label
                  htmlFor="piValue"
                  style={{ display: "block", marginBottom: 4, fontWeight: "bold" }}
                >
                  Select π (Pi) value:
                </label>
                <select
                  id="piValue"
                  value={piValue}
                  onChange={(e) => setPiValue(Number(e.target.value))}
                  style={{
                    width: "100%",
                    padding: "8px",
                    border: "1px solid #ccc",
                    borderRadius: 4,
                  }}
                >
                  <option value={3.14}>3.14 (Approximate)</option>
                  <option value={3.1416}>3.1416 (Common)</option>
                  <option value={Math.PI}>Math.PI (Full)</option>
                </select>
              </div>

              {/* Unit Selection */}
              <div style={{ marginBottom: 16 }}>
                <label
                  htmlFor="unit"
                  style={{ display: "block", marginBottom: 4, fontWeight: "bold" }}
                >
                  Select radius unit:
                </label>
                <select
                  id="unit"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "8px",
                    border: "1px solid #ccc",
                    borderRadius: 4,
                  }}
                >
                  <option value="px">Pixels (px)</option>
                  <option value="cm">Centimeters (cm)</option>
                  <option value="m">Meters (m)</option>
                </select>
              </div>
            </div>

            {/* Close Button */}
            <button
              onClick={() => setIsOpen(false)}
              style={{
                background: "#ff6347",
                color: "#fff",
                padding: "10px 20px",
                borderRadius: 6,
                border: "none",
                cursor: "pointer",
                fontSize: 16,
                marginTop: 20,
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
