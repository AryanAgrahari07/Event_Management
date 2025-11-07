import React, {useState} from 'react'
import "./createevent.css"
import { useEventContext } from "../context/EventContext";
import CreatableSelect from "react-select/creatable";
import { DateTime } from "luxon";
import Select from "react-select";

export default function CreateEvent (){
  
  const { createEvent, profiles, addProfile } = useEventContext();

  const [selectedProfiles, setSelectedProfiles] = useState([]);
  const [timezone, setTimezone] = useState("ET");
  const [startdate, setStartDate] = useState("");
  const [starttime, setStartTime] = useState("09:00");
  const [enddate, setEndDate] = useState("");
  const [endtime, setEndTime] = useState("09:00");

  const options = profiles.map((p) => ({
    value: p._id,
    label: p.name,
  }));

  const timezoneOptions = [
    { value: "UTC", label: "UTC" },
    { value: "ET", label: "Eastern Time (ET)" },
    { value: "IST", label: "India Standard Time (IST)" },
  ];
  

  const handleProfileChange = async (selectedValues) => {
    const last = selectedValues?.[selectedValues.length - 1];

    if (last?.__isNew__) {
      const saved = await addProfile(last.value);
      if (saved?._id) {
        setSelectedProfiles([
          ...selectedValues.slice(0, -1),
          { value: saved._id, label: saved.name },
        ]);
      }
    } else {
      setSelectedProfiles(selectedValues || []);
    }
  };

  const toISO = (d, t, tz) => {
    const zone =
      tz === "ET"
        ? "America/New_York"
        : tz === "IST"
        ? "Asia/Kolkata"
        : "UTC";
    return DateTime.fromISO(`${d}T${t}`, { zone }).toUTC().toISO();
  };

  const handleCreateEvent = async() => {
    if (!selectedProfiles || !startdate || !starttime || !enddate || !endtime) {
      alert("All fields are required!");
      return;
    }

    const startISO = toISO(startdate, starttime, timezone);
    const endISO = toISO(enddate, endtime, timezone);

    if (new Date(endISO) < new Date(startISO)) {
      alert("End time cannot be before start time");
      return;
    }

    const payload = {
      profiles: selectedProfiles.map((p) => p.value),
      timezone,
      starttime: startISO,
      endtime: endISO,
    };

    const response = await createEvent(payload);
    if (response) {
      setSelectedProfiles([]);
      setTimezone("ET");
      setStartDate("");
      setStartTime("09:00");
      setEndDate("");
      setEndTime("09:00");
    }
  };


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
        ? "#6952e0"    // hovered option
        : "#fff",
      color: state.isSelected || state.isFocused ? "#ffffff" : "#333",
      ":active": {
        backgroundColor: state.isSelected ? "#6a67ce" : "#6952e0",
      },
    }),
  };
  


  return (
    <div className="box-left">
        <h2>Create Event</h2>

        <label>Profiles</label>
        <CreatableSelect
          isMulti
          isClearable
          value={selectedProfiles}
          onChange={handleProfileChange}
          options={options}
          placeholder="Select or type to add profile..."
          formatCreateLabel={(inputValue) => `➕ Add "${inputValue}"`}
          filterOption={(option, raw) =>
            option.label.toLowerCase().includes(raw.toLowerCase())
          }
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
          <input type="date" value={startdate} onChange={(e) => setStartDate(e.target.value)} className="datetime-input"/>
          <input type="time" value={starttime} onChange={(e) => setStartTime(e.target.value)} className="datetime-input"/>
        </div>

        <label>End Date & Time</label>
        <div className="datetime-row">
          <input type="date" value={enddate}
           onChange={(e) => {
              const val = e.target.value;
              if (startdate && val < startdate) {
                alert("End date cannot be before start date");
                return;
              }
              setEndDate(val);
            }}
            min={startdate || undefined} 
            className="datetime-input"
          />
          <input type="time" value={endtime}
           onChange={(e) => {
              const val = e.target.value;

              if (startdate && enddate === startdate && val < starttime) {
                alert("End time cannot be before start time");
                return;
              }

              setEndTime(val);
            }}
            className="datetime-input"
          />
        </div>

        <button className="btn" onClick={handleCreateEvent}>+ Create Event</button>
    </div>
  )
}

