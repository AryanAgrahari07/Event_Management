import { createContext,useContext,useEffect,useState } from "react";

const EventContext = createContext();
export function useEventContext() {
  return useContext(EventContext);
}

const BASE_URL = import.meta.env.VITE_BACKEND_URL;
// const BASE_URL = "http://localhost:4000/api";

export default function EventProvider({ children }) {
  const [profiles, setProfiles] = useState([]);
  const [currentProfile, setCurrentProfile] = useState(null);
  const [events, setEvents] = useState([]);
  const [viewTZ, setViewTZ] = useState("UTC");

 // profiles
  const fetchProfiles = async () => {
    try {
        const res = await fetch(`${BASE_URL}/profiles`);
        const data = await res.json();
        const list = data?.profiles || data || [];
  
        setProfiles(list);
  
    } catch (err) {
      console.error("Error fetching profiles", err);
    }
  };


// adding a new profile
  const addProfile = async (name) => {
    const body = { name };
    try {
      const res = await fetch(`${BASE_URL}/profiles/create-profile`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json(); 
     
      if (data?.profile) {
        setProfiles((prev) => [...prev, data.profile]);
        return data.profile;
      }

      return null;
    } catch (e) {
      console.error("addProfile error:", e);
      return null;
    }
  };

  const fetchEventsByProfile = async (profileId) => {
    if (!profileId) return;
    try {
      const res = await fetch(`${BASE_URL}/events/events/${profileId}`);
      const data = await res.json();
      setEvents(data?.events || []);
    } catch (err) {
      console.error("Error fetching events:", err);
    }
  };

  // create a new event
  const createEvent = async (payload) => {
    try {
      const res = await fetch(`${BASE_URL}/events/create-event`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (currentProfile?._id) {
        await fetchEventsByProfile(currentProfile._id);
      }

      return data?.newevent || null;
    } catch (e) {
      console.error("createEvent error:", e);
      return null;
    }
  };

  const updateEvent = async (eventId, payload) => {
    try {
      await fetch(`${BASE_URL}/events/update-event/${eventId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (currentProfile?._id) {
        await fetchEventsByProfile(currentProfile._id);
      }
    } catch (err) {
      console.error(" updateEvent error:", err);
    }
  };


  useEffect(() => {
    fetchProfiles();
  }, []);

  useEffect(() => {
    if (currentProfile?._id) {
      fetchEventsByProfile(currentProfile._id);
    }
  }, [currentProfile]);

  return (
    <EventContext.Provider
      value={{
        profiles,
        setProfiles,
        currentProfile,
        setCurrentProfile,
        events,
        setEvents, 
        addProfile, 
        createEvent,
        updateEvent,
        viewTZ,
        setViewTZ,
      }}
    >
      {children}
    </EventContext.Provider>
  );
}
