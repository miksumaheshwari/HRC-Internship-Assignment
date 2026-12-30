import { useState } from "react";
import locationsData from "../data/locationsData.json";
import { getLocalLocations, saveLocalLocations } from "../data/localStore.js";

export function LocationsPage() {
  const [locations, setLocations] = useState(() => getLocalLocations(locationsData));
  const [message, setMessage] = useState("");

  function toggle(type, id) {
    const next = {
      ...locations,
      [type]: locations[type].map((place) => place.id === id
        ? { ...place, status: place.status === "Available" ? "Occupied" : "Available" }
        : place),
    };
    if (saveLocalLocations(next)) { setLocations(next); setMessage("Availability saved on this device."); }
    else setMessage("Could not save the availability change.");
  }

  function list(type, title, extraColumn) {
    return <section className="card" key={type}>
      <div className="card-heading"><h2>{title}</h2><span className="sample-label">{locations[type].length} demo records</span></div>
      <div className="staff-table-wrap"><table className="staff-table"><thead><tr><th>Name</th>{extraColumn && <th>{extraColumn}</th>}<th>Status</th><th>Action</th></tr></thead>
        <tbody>{locations[type].map((place) => <tr key={place.id}><td>{place.name}</td>{extraColumn && <td>{place.seats} seats</td>}<td>{place.status}</td>
          <td><button className="text-button" type="button" onClick={() => toggle(type, place.id)}>Mark {place.status === "Available" ? "occupied" : "available"}</button></td></tr>)}</tbody>
      </table></div>
    </section>;
  }

  return <div className="page-stack">
    <section className="page-heading"><div><p className="section-label">SERVICE LOCATIONS</p><h1>Tables and rooms</h1><p className="muted">Availability is shared with the order form on this browser.</p></div><span className="sample-label">Demo data</span></section>
    <p className="form-message" role="status">{message}</p>
    {list("tables", "Restaurant tables", "Capacity")}
    {list("rooms", "Guest rooms")}
    <p className="muted small-note">Creating an order changes the selected location to Occupied. Mark it Available here when service is finished.</p>
  </div>;
}
