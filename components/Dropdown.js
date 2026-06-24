'use client';

import { excelData } from "@/data/exceltemplate";
import { useCallback, useEffect, useRef, useState } from "react";
import DynamicForm from "./DynamicForm";

const Dropdown = () => {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const wrapperRef = useRef(null);

  // filter dropdown
  const filteredData = excelData.filter(item =>
    item.fileName.toLowerCase().includes(search.toLowerCase())
  );

  // select item
  const handleSelect = useCallback((item) => {
    setSelectedTemplate(item);
    setSearch(item.fileName);
    setOpen(false);
  }, []);

  // close dropdown outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // submit logic
  const handleSubmit = () => {
    if (selectedTemplate?.fileName === "Planning Preparation") {
      setShowForm(true);
    } else {
      setShowForm(false);
    }
  };

  return (
    <div ref={wrapperRef} className="w-80 relative">
      <h2 className="mb-2 font-semibold">Dynamic Novac Doc</h2>

      {/* INPUT */}
      <input
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setOpen(true);

          // reset selection if user edits
          setSelectedTemplate(null);
          setShowForm(false);
        }}
        onFocus={() => setOpen(true)}
        placeholder="Search..."
        className="w-full border px-3 py-2 rounded-md"
      />

      {/* DROPDOWN */}
      {open && (
        <div className="absolute w-full border bg-white mt-1 rounded-md shadow-md max-h-40 overflow-auto z-10">
          {filteredData.length > 0 ? (
            filteredData.map((item) => (
              <div
                key={item.id}
                onClick={() => handleSelect(item)}
                className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
              >
                {item.fileName}
              </div>
            ))
          ) : (
            <div className="px-3 py-2 text-gray-500">
              No results found
            </div>
          )}
        </div>
      )}

      {/* SUBMIT */}
      <button
        onClick={handleSubmit}
        className="mt-3 bg-blue-500 text-white px-4 py-2 rounded"
      >
        Submit
      </button>

      {/* CONDITIONAL FORM */}
      {showForm && (
        <DynamicForm selectedTemplate={selectedTemplate} />
      )}
    </div>
  );
};

export default Dropdown;