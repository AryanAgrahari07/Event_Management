import React, { useEffect, useState } from "react";
import CreatableSelect from "react-select/creatable";
import { DateTime } from "luxon";
import "./editevent.css";
import { useEventContext } from "../context/EventContext";
import Select from "react-select";

export default function EditEvent({ open, onClose, event }) {
  const { profiles, addProfile, updateEvent } = useEventContext();

  const [selectedProfiles, setSelectedProfiles] = useState([]);
  const [timezone, setTimezone] = useState("UTC");
  const [startDate, setStartDate] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [endDate, setEndDate] = useState("");
  const [endTime, setEndTime] = useState("09:00");

  // Converting ISO to --> local date/time 
  const toLocalParts = (iso, tz) => {
    const dt = DateTime.fromISO(iso).setZone(
      tz === "ET"
        ? "America/New_York"
        : tz === "IST"
        ? "Asia/Kolkata"
        : "UTC"
    );
    return { date: dt.toFormat("yyyy-MM-dd"), time: dt.toFormat("HH:mm") };
  };

  // Converting back the local date + time to --> ISO in timezone
  const toISO = (d, t, tz) => {
    const zone =
      tz === "ET"
        ? "America/New_York"
        : tz === "IST"
        ? "Asia/Kolkata"
        : "UTC";
    return DateTime.fromISO(`${d}T${t}`, { zone }).toUTC().toISO();
  };

  
  useEffect(() => {
    if (!open || !event) return;

    setTimezone(event.timezone || "UTC");

  
    setSelectedProfiles(
      (event.profiles || []).map((p) => ({
        value: p._id,
        label: p.name,
      }))
    );

    const s = toLocalParts(event.starttime, event.timezone);
    const e = toLocalParts(event.endtime, event.timezone);

    setStartDate(s.date);
    setStartTime(s.time);
    setEndDate(e.date);
    setEndTime(e.time);
  }, [open, event]);



  const handleProfileChange = async (values) => {
    const last = values?.[values.length - 1];
    if (last?.__isNew__) {
      const saved = await addProfile(last.value);
      if (saved?._id) {
        setSelectedProfiles([
          ...values.slice(0, -1),
          { value: saved._id, label: saved.name },
        ]);
      }
    } else {
      setSelectedProfiles(values || []);
    }
  };


  const handleUpdate = async () => {
    if (!startDate || !startTime || !endDate || !endTime || !selectedProfiles.length) {
      alert("Please fill all fields");
      return;
    }

    const startISO = toISO(startDate, startTime, timezone);
    const endISO = toISO(endDate, endTime, timezone);

    if (new Date(endISO) < new Date(startISO)) {
      alert("End time cannot be before start time");
      return;
    }

    await updateEvent(event._id, {
      starttime: startISO,
      endtime: endISO,
      timezone,
      profiles: selectedProfiles.map((p) => p.value),
    });

    onClose();
  };

  if (!open) return null;


  const selectStyles = {
    control: (base, state) => ({
      ...base,
      backgroundColor: "#f6f7f9",
      borderRadius: "6px",
      minHeight: "36px",
      cursor: "pointer",
    }),
  
    option: (base, state) => ({
      ...base,
      backgroundColor: state.isSelected
        ? "#6a67ce"    // selected one
        : state.isFocused
        ? "#6952e0"    // hovered one
        : "#fff",
      color: state.isSelected || state.isFocused ? "#ffffff" : "#333",
      ":active": {
        backgroundColor: state.isSelected ? "#6a67ce" : "#6952e0",
      },
    }),
  };
  

  const timezoneOptions = [
    { value: "UTC", label: "UTC" },
    { value: "ET", label: "Eastern Time (ET)" },
    { value: "IST", label: "India Standard Time (IST)" },
  ];


  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Edit Event</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <label>Profiles</label>
        <CreatableSelect
          isMulti
          value={selectedProfiles}
          onChange={handleProfileChange}
          options={profiles.map((p) => ({ value: p._id, label: p.name }))}
          styles={selectStyles}
        />


        <label>Timezone</label>
        <Select
            value={timezoneOptions.find(t => t.value === timezone)}
            onChange={(opt) => setTimezone(opt.value)}
            options={timezoneOptions}
            isSearchable={true}
            placeholder="Search timezone..."
            styles={selectStyles}
          />


        <label>Start Date & Time</label>
        <div className="datetime-row">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="datetime-input"
          />
          <input
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="datetime-input"
          />
        </div>

        <label>End Date & Time</label>
        <div className="datetime-row">
          <input
            type="date"
            value={endDate}
            onChange={(e) => {
              const val = e.target.value;
              if (startDate && val < startDate) {
                alert("End date cannot be before start date");
                return;
              }
              setEndDate(val);
            }}
            min={startDate || undefined}
            className="datetime-input"
          />
          <input
            type="time"
            value={endTime}
            onChange={(e) => {
              const val = e.target.value;

              if (startDate && endDate === startDate && val < startTime) {
                alert("End time cannot be before start time");
                return;
              }

              setEndTime(val);
            }}
            className="datetime-input"
          />
        </div>


        <div className="modal-footer">
          <button className="cancel-btn" onClick={onClose}>Cancel</button>
          <button className="update-btn" onClick={handleUpdate}>Update Event</button>
        </div>
      </div>
    </div>
  );
}
