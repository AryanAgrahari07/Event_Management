import React from "react";
import { DateTime } from "luxon";
import "./editevent.css";
import { useEventContext } from "../context/EventContext";

export default function Logs({ open, onClose, event }) {
  const { viewTZ } = useEventContext();

  if (!open || !event) return null;

  const getZone = () => {
    return viewTZ === "ET"
      ? "America/New_York"
      : viewTZ === "IST"
      ? "Asia/Kolkata"
      : "UTC";
  };

  const formatTimestamp = (iso) => {
    return DateTime.fromISO(iso).setZone(getZone()).toFormat("dd LLL yyyy, hh:mm a");
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Event Update History</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        {!event.logs || event.logs.length === 0 ? (
          <p style={{ textAlign: "center", color: "#777" }}>
            No update history yet
          </p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {event.logs.map((log, index) => (
              <div key={index} style={{ border: "1px solid #e3e3e3", padding: "10px", borderRadius: "8px", background: "#fafafa",}}>
                <p style={{ margin: "0 0 6px 0", color: "#444", fontSize: "14px" }}>
                  🕒 {formatTimestamp(log.updatedat)}
                </p>

                {log.changes?.map((change, i) => (
                  <p key={i} style={{ margin: "2px 0", fontSize: "14px" }}>
                    • {change}
                  </p>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
