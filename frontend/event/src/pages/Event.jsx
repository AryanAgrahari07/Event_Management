import "./event.css"
import CreateEvent from "../components/CreateEvent";
import EventsList from "../components/EventsList";
import { useEventContext } from "../context/EventContext";
import CreatableSelect from "react-select/creatable";

export default function Event() {
  const { profiles, currentProfile, setCurrentProfile, addProfile  } = useEventContext();

  const options = profiles.map((p) => ({
    value: p._id,
    label: p.name,
  }));

  const handleProfileChange = async (selected) => {
    if (!selected) {
      setCurrentProfile(null);
      setEvents([]);
      return;
    }

    if (selected.__isNew__) {
      const saved = await addProfile(selected.value);
      if (saved?._id) {
        setCurrentProfile(saved); 
      }
    } else {
      const selectedProfile = profiles.find((p) => p._id === selected.value);
      setCurrentProfile(selectedProfile || null);
    }
  };


  const selectStyles = {
    container: (base) => ({
      ...base,
      width: "100%", 
    }),

    control: (base, state) => ({
      ...base,
      backgroundColor: "#f6f7f9",
      borderRadius: "6px",
      minHeight: "36px",
      cursor: "pointer",
      width: "100%"
    }),
  
    option: (base, state) => ({
      ...base,
      backgroundColor: state.isSelected
        ? "#6a67ce"    // selected one 
        : state.isFocused
        ? "#6952e0"    // hovered one
        : "#ffffff",
      color: state.isSelected || state.isFocused ? "#ffffff" : "#333333",
      ":active": {
      backgroundColor: state.isSelected ? "#6a67ce" : "#6952e0",
    },
    }),
  };
  


  return (
    <div className="main">
      <div className="nav">
        <div className="nav-l">
            <h2 className="heading">Event Management</h2>
            <p className="heading-2">Create and manage events across multiple timezones</p>
        </div>

        <div className="nav-r">
        <CreatableSelect
            isClearable
            value={
            currentProfile
                ? { value: currentProfile._id, label: currentProfile.name }
                : null
            }
            onChange={handleProfileChange}
            options={options}
            placeholder="Select or add profile..."
            formatCreateLabel={(inputValue) => `➕ Add "${inputValue}"`}
            styles={selectStyles}
        />
        </div>
      </div>
    

      <div className="main-box">
        <CreateEvent />
        <EventsList />
      </div>
    </div>
  );
}
