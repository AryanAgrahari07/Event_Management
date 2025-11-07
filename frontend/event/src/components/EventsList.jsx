import React, {useState} from 'react'
import "./eventslist.css"
import { DateTime } from "luxon";
import { useEventContext } from "../context/EventContext";
import EditEvent from './EditEvent';
import Logs from './Logs';
import Select from "react-select";

export default function EventsList (){
    const { events, viewTZ, setViewTZ } = useEventContext();
    
    const [editOpen, setEditOpen] = useState(false);
    const [logsOpen, setLogsOpen] = useState(false);
    const [activeEvent, setActiveEvent] = useState(null);


    const timezoneOptions = [
      { value: "UTC", label: "UTC" },
      { value: "ET", label: "Eastern Time (ET)" },
      { value: "IST", label: "India Standard Time (IST)" },
    ];

    
   // Convert ISO to formatted string
   const formatInTZ = (iso) => {
        const zone =
        viewTZ === "ET"
        ? "America/New_York"
        : viewTZ === "IST"
        ? "Asia/Kolkata"
        : "UTC";

        return DateTime.fromISO(iso, { zone: "utc" })
           .setZone(zone)
           .toFormat("dd LLL yyyy, hh:mm a");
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
        ? "#6952e0"    // hovered one
        : "#fff",
      color: state.isSelected || state.isFocused ? "#ffffff" : "#333",
      ":active": {
        backgroundColor: state.isSelected ? "#6a67ce" : "#6952e0",
      },
    }),
  };

  return (
    <div className='box-right'>
        <h2>Events</h2>      
        
        <label>View in Timezone</label>
        <Select
          value={timezoneOptions.find((tz) => tz.value === viewTZ)}
          onChange={(opt) => setViewTZ(opt.value)}
          options={timezoneOptions}
          isSearchable={true}
          placeholder="Search timezone..."
          styles={selectStyles}
        />
        
        <div className="event-list">
        {(!events || events.length === 0) && <p>No events found</p>}

        {events?.map((event) => (
          <div key={event._id} className="event-card">
            <div className="eventInfo">
              <p className="profiles">
                👥 {event?.profiles?.map((p) => p.name).join(", ")}
              </p>
              <p>
                <strong>Start:</strong> {formatInTZ(event.starttime)}
              </p>
              <p>
                <strong>End:</strong> {formatInTZ(event.endtime)}
              </p>
              <p>
                <strong>Timezone:</strong> {event.timezone}
              </p>
            </div>

            <div className="eventActions">
              <button className="btn edit-btn" 
                    onClick={() => {
                        setActiveEvent(event);
                        setEditOpen(true);
                    }}>
                    Edit
              </button>
              <button className="btn log-btn" 
              onClick={() => {
                setActiveEvent(event);
                setLogsOpen(true);
              }}
              >View Logs</button>
            </div>
          </div>
        ))}
      </div>

    <EditEvent open={editOpen} onClose={() => setEditOpen(false)} event={activeEvent} />
    <Logs open={logsOpen} onClose={() => setLogsOpen(false)} event={activeEvent} />

    </div>
  );
}
