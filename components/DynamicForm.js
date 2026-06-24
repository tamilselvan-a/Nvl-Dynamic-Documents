'use client';

import { useState,useEffect } from "react";
import { data as users } from "@/data/data";
import { handleExport } from "./DownloadFile";

const labels = [
  "Impact Analysis Preparation", "Impact Analysis Review", "Planning Preparation",
  "Planning Review", "Unit Test Case Preparation", "Unit Test Review",
  "Design & Coding", "Designing & Code Review", "Unit Testing",
  "Test Case Preparation", "Test Case Review", "Testing",
  "UAT Deploy Preparation", "LIVE Deploy Preparation"
];

export default function DynamicForm({ selectedTemplate }) {
  const [formData, setFormData] = useState({});
  const [targetDuration, setTargetDuration] = useState(8); // user input for total hrs
const [autoDuration, setAutoDuration] = useState(false);
const [customizationValue, setCustomizationValue] = useState("");
const [applyCustomization, setApplyCustomization] = useState(false);
const [ticketId, setTicketId] = useState("");

useEffect(() => {
  if (autoDuration) {
    const autoValues = {
      1: 0.15, 2: 0.15, 3: 0.15, 4: 0.15, 5: 0.15, 6: 0.15,
      8: 0.15, 9: 0.15,
      13: 0.8,
      14: 0.5
    };
    setFormData(prev => {
      const updated = { ...prev };
      Object.entries(autoValues).forEach(([index, value]) => {
        const label = labels[index - 1]; // labels are 0-based
        updated[label] = { ...(updated[label] || {}), duration: value };
      });
      return updated;
    });
  } else {
    // reset durations when toggle off
    setFormData(prev => {
      const updated = { ...prev };
      labels.forEach(label => {
        if (updated[label]) updated[label].duration = "";
      });
      return updated;
    });
  }
}, [autoDuration]);

  const handleChange = (label, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [label]: {
        ...prev[label],
        [field]: value
      }
    }));
  };

  // calculate total duration
  const totalDuration = Object.values(formData)
    .reduce((sum, item) => sum + (Number(item?.duration) || 0), 0);

  return (
    <div className="mt-5 space-y-4">
      <h3 className="font-semibold text-lg">
        Dynamic Form - {selectedTemplate?.fileName}
      </h3>

      {/* Target Duration Input */}
      <div className="flex items-center gap-3 mb-4">
        <label className="font-medium">Duration (hrs):</label>
        <input
          type="number"
          className="border px-2 py-1 rounded w-24"
          value={targetDuration}
          onChange={(e) => setTargetDuration(Number(e.target.value))}
        />
      </div>
      <div className="mt-4">
  <label className="font-medium">Customization:</label>
  <textarea
    className="border px-3 py-2 rounded w-full mt-2"
    rows={3}
    value={customizationValue}
    onChange={(e) => setCustomizationValue(e.target.value)}
  />
  <div className="flex items-center gap-2 mt-2">
    <input
      type="checkbox"
      checked={applyCustomization}
      onChange={() => setApplyCustomization(!applyCustomization)}
    />
    <span>Apply to all Sub-Tasks</span>
  </div>
</div>
<div className="mt-4">
  <label className="font-medium">Ticket ID:</label>
  <input
    type="text"
    className="border px-3 py-2 rounded w-64 mt-2"
    value={ticketId}
    onChange={(e) => setTicketId(e.target.value)}
  />
</div>

      {/* HEADER ROW */}
      <div className="grid grid-cols-5 gap-3 font-bold border-b pb-2 text-sm w-250">
        <div>Sub-Task</div>
        <div>Developer</div>
        <div>Plan Start Date</div>
        <div>Plan End Date</div>
        <div className="flex items-center gap-2">
    Duration (hrs)
    <label className="flex items-center gap-1 text-xs font-normal">
      <input
        type="checkbox"
        checked={autoDuration}
        onChange={() => setAutoDuration(!autoDuration)}
      />
      Auto
    </label>
  </div>
      </div>

      {/* FORM ROWS */}
      {labels.map((label) => (
        <div key={label} className="grid grid-cols-5 gap-3 items-center text-sm w-250">
          {/* Sub-Task */}
          <div className="truncate">{label}</div>

          {/* Developer */}
          <select
            className="border px-2 py-1 rounded"
            value={formData[label]?.developer || ""}
            onChange={(e) => handleChange(label, "developer", e.target.value)}
          >
            <option value="">Select User</option>
            {users.map((u) => (
              <option key={u.id} value={u.name}>{u.name}</option>
            ))}
          </select>

          {/* Plan Start Date */}
          <input
            type="date"
            className="border px-2 py-1 rounded"
            value={formData[label]?.startDate || ""}
            onChange={(e) => handleChange(label, "startDate", e.target.value)}
          />

          {/* Plan End Date */}
          <input
            type="date"
            className="border px-2 py-1 rounded"
            value={formData[label]?.endDate || ""}
            onChange={(e) => handleChange(label, "endDate", e.target.value)}
          />

          {/* Duration */}
          <input
            type="number"
            className="border px-2 py-1 rounded w-20"
            value={formData[label]?.duration || ""}
            onChange={(e) => handleChange(label, "duration", e.target.value)}
          />
        </div>
      ))}

      {/* Validation */}
      <div className="mt-4 font-medium">
        Total Duration: {totalDuration} hrs
        {totalDuration === targetDuration ? (
          <span className="text-green-600 ml-2">✔ Matches target</span>
        ) : (
          <span className="text-red-600 ml-2">
            ✘ Must equal {targetDuration} hrs
          </span>
        )}
      </div>
      <button
  onClick={() => handleExport(formData,targetDuration,customizationValue,applyCustomization,ticketId)}
  className="mt-4 bg-green-600 text-white px-4 py-2 rounded"
>
  Download Filled Template
</button>

    </div>
  );
}
