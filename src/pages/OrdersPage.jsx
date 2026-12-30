import { useMemo, useState } from "react";
import { getLocalMenu, getLocalOrders, getLocalLocations, saveLocalMenu, saveLocalOrders, saveLocalLocations } from "../data/localStore.js";
import locationsData from "../data/locationsData.json";
import { advanceOrderStatus, calculateCartTotal, createOrderRecord, filterMenuItems, ORDER_STATUSES, reserveLocation } from "../data/orderWorkflow.js";

const defaultMenu = [
  { id: "m1", name: "Masala dosa", category: "Meals", price: 160, available: true },
  { id: "m2", name: "Paneer wrap", category: "Meals", price: 190, available: true },
  { id: "m3", name: "Veg thali", category: "Meals", price: 240, available: true },
  { id: "m4", name: "Filter coffee", category: "Drinks", price: 80, available: true },
  { id: "m5", name: "Mango lassi", category: "Drinks", price: 110, available: false },
  { id: "m6", name: "Gulab jamun", category: "Dessert", price: 90, available: true },
];
const money = (amount) => `₹${Number(amount).toLocaleString("en-IN")}`;

export function OrdersPage() {
  const [orders, setOrders] = useState(getLocalOrders);
  const [locations, setLocations] = useState(() => getLocalLocations(locationsData));
  const [menu, setMenu] = useState(() => getLocalMenu(defaultMenu));
  const [manageMenu, setManageMenu] = useState(false);
  const [menuName, setMenuName] = useState("");
  const [menuCategory, setMenuCategory] = useState("Meals");
  const [menuPrice, setMenuPrice] = useState("");
  const [priceDrafts, setPriceDrafts] = useState({});
  const [menuMessage, setMenuMessage] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [availability, setAvailability] = useState("available");
  const [cart, setCart] = useState([]);
  const [service, setService] = useState("Table");
  const [reference, setReference] = useState("");
  const [message, setMessage] = useState("");

  const visibleMenu = useMemo(() => filterMenuItems(menu, { search, category, availability }), [menu, search, category, availability]);
  const total = calculateCartTotal(cart);
  const locationType = service === "Table" ? "tables" : "rooms";
  const availableLocations = locations[locationType].filter((item) => item.status === "Available");

  function changeQuantity(item, change) {
    setCart((current) => {
      const found = current.find((line) => line.id === item.id);
      if (!found && change > 0) return [...current, { ...item, quantity: 1 }];
      return current.map((line) => line.id === item.id
        ? { ...line, quantity: line.quantity + change } : line)
        .filter((line) => line.quantity > 0);
    });
  }

  function createOrder(event) {
    event.preventDefault();
    if (!cart.length) { setMessage("Cart mein pehle menu item add karein."); return; }
    const cleanReference = reference.trim();
    const selectedLocation = availableLocations.find((place) => place.id === cleanReference);
    if (!selectedLocation) { setMessage(`Available ${service.toLowerCase()} select karein.`); return; }
    const nextLocations = reserveLocation(locations, locationType, selectedLocation.id);
    if (!nextLocations) { setMessage(`Available ${service.toLowerCase()} select karein.`); return; }
    if (!saveLocalLocations(nextLocations)) { setMessage("Location busy mark nahi hui. Dobara try karein."); return; }
    const next = [createOrderRecord({
      id: `DF-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      cart,
      service,
      locationType,
      location: selectedLocation,
    }), ...orders];
    if (!saveLocalOrders(next)) {
      saveLocalLocations(locations);
      setMessage("Order save nahi hua. Browser storage check karein.");
      return;
    }
    setLocations(nextLocations);
    setOrders(next);
    setCart([]);
    setReference("");
    setMessage("Order create ho gaya aur KOT queue mein aa gaya.");
  }

  function advanceOrder(order) {
    const next = advanceOrderStatus(orders, order.id);
    if (next.every((item, index) => item === orders[index])) return;
    if (saveLocalOrders(next)) setOrders(next);
  }

  function addMenuItem(event) {
    event.preventDefault();
    const name = menuName.trim();
    const price = Number(menuPrice);
    if (!name || !Number.isFinite(price) || price <= 0) {
      setMenuMessage("Item name aur zero se zyada valid price enter karein.");
      return;
    }
    const next = [...menu, {
      id: `menu-${globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36)}`,
      name,
      category: menuCategory,
      price,
      available: true,
    }];
    if (!saveLocalMenu(next)) { setMenuMessage("Menu save nahi hua. Browser storage check karein."); return; }
    setMenu(next);
    setMenuName("");
    setMenuPrice("");
    setMenuMessage(`${name} menu mein add ho gaya.`);
  }

  function saveMenuPrice(item) {
    const price = Number(priceDrafts[item.id] ?? item.price);
    if (!Number.isFinite(price) || price <= 0) {
      setMenuMessage("Price zero se zyada hona chahiye.");
      return;
    }
    const next = menu.map((entry) => entry.id === item.id ? { ...entry, price } : entry);
    if (!saveLocalMenu(next)) { setMenuMessage("Price save nahi hua. Browser storage check karein."); return; }
    setMenu(next);
    setPriceDrafts((drafts) => ({ ...drafts, [item.id]: String(price) }));
    setMenuMessage(`${item.name} ka price update ho gaya.`);
  }

  function deleteMenuItem(item) {
    const next = menu.filter((entry) => entry.id !== item.id);
    if (!saveLocalMenu(next)) { setMenuMessage("Menu item delete nahi hua. Browser storage check karein."); return; }
    setMenu(next);
    setMenuMessage(`${item.name} menu se delete ho gaya.`);
  }

  return <div className="page-stack">
    <section className="page-heading">
      <div><p className="section-label">RESTAURANT</p><h1>Menu &amp; orders</h1>
        <p className="muted">Search the sample menu, create an order and move it through the kitchen.</p></div>
      <span className="sample-label">Demo data · saved on this device</span>
    </section>

    <section className="card">
      <div className="card-heading"><h2>Menu</h2>
        <div className="order-filters">
          <label className="search-control">Search menu<input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Dish name" /></label>
          <label className="search-control">Category<select value={category} onChange={(e) => setCategory(e.target.value)}>
            {["All", "Meals", "Drinks", "Dessert"].map((item) => <option key={item}>{item}</option>)}
          </select></label>
          <label className="search-control">Show<select value={availability} onChange={(e) => setAvailability(e.target.value)}>
            <option value="available">Available items</option><option value="all">All items</option>
          </select></label>
          <button className="button-secondary" type="button" aria-expanded={manageMenu} onClick={() => setManageMenu((open) => !open)}>{manageMenu ? "Close menu manager" : "Manage menu"}</button>
        </div>
      </div>
      {manageMenu && <div className="menu-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setManageMenu(false); }}>
        <section className="menu-manager" role="dialog" aria-modal="true" aria-labelledby="menu-manager-title" onKeyDown={(event) => { if (event.key === "Escape") setManageMenu(false); }}>
        <div className="menu-manager-heading"><div><p className="section-label">MENU SETTINGS</p><h2 id="menu-manager-title">Add, update or delete menu items</h2></div><button className="button-secondary" type="button" onClick={() => setManageMenu(false)}>Close</button></div>
        <h3>Add menu item</h3>
        <form className="order-create-form" onSubmit={addMenuItem}>
          <label className="search-control">Item name<input value={menuName} onChange={(event) => setMenuName(event.target.value)} maxLength="80" required /></label>
          <label className="search-control">Category<select value={menuCategory} onChange={(event) => setMenuCategory(event.target.value)}><option>Meals</option><option>Drinks</option><option>Dessert</option></select></label>
          <label className="search-control">Price (₹)<input type="number" min="0.01" step="0.01" value={menuPrice} onChange={(event) => setMenuPrice(event.target.value)} required /></label>
          <button className="button-primary" type="submit">Add item</button>
        </form>
        <div className="staff-table-wrap"><table className="staff-table"><thead><tr><th>Menu item</th><th>Price (₹)</th><th>Action</th></tr></thead>
          <tbody>{menu.map((item) => <tr key={item.id}><td>{item.name} · {item.category}</td>
            <td><input aria-label={`Price for ${item.name}`} type="number" min="0.01" step="0.01" value={priceDrafts[item.id] ?? item.price} onChange={(event) => setPriceDrafts((drafts) => ({ ...drafts, [item.id]: event.target.value }))} /></td>
            <td><div className="quantity-controls"><button className="text-button" type="button" onClick={() => saveMenuPrice(item)}>Save price</button><button className="text-button danger-button" type="button" onClick={() => deleteMenuItem(item)}>Delete item</button></div></td>
          </tr>)}</tbody></table></div>
        <p className="form-message" role="status">{menuMessage}</p>
        <p className="muted small-note">Menu changes are saved in this browser. Existing carts and orders keep their saved prices.</p>
        </section>
      </div>}
      <div className="menu-grid">{visibleMenu.map((item) => <article className="menu-item" key={item.id}>
        <div><p className="section-label">{item.category}</p><h3>{item.name}</h3><strong>{money(item.price)}</strong></div>
        <button className="text-button" type="button" disabled={!item.available} onClick={() => changeQuantity(item, 1)}>
          {item.available ? "Add" : "Unavailable"}
        </button>
      </article>)}{visibleMenu.length === 0 && <p className="muted">No menu items match this search.</p>}</div>
    </section>

    <section className="card">
      <h2>Cart and billing</h2>
      {cart.length ? <div className="staff-table-wrap"><table className="staff-table"><thead><tr><th>Item</th><th>Price</th><th>Qty</th><th>Line total</th></tr></thead>
        <tbody>{cart.map((line) => <tr key={line.id}><td>{line.name}</td><td>{money(line.price)}</td>
          <td><div className="quantity-controls"><button className="text-button" type="button" aria-label={`Remove one ${line.name}`} onClick={() => changeQuantity(line, -1)}>−</button><span>{line.quantity}</span><button className="text-button" type="button" aria-label={`Add one ${line.name}`} onClick={() => changeQuantity(line, 1)}>+</button></div></td>
          <td>{money(line.price * line.quantity)}</td></tr>)}</tbody></table></div> : <p className="muted">Cart is empty. Add an available menu item to begin.</p>}
      <p className="order-total">Total <strong>{money(total)}</strong></p>
      <form className="order-create-form" onSubmit={createOrder}>
        <label className="search-control">Service<select value={service} onChange={(e) => setService(e.target.value)}><option>Table</option><option>Room</option></select></label>
        <label className="search-control">Available {service}<select value={reference} onChange={(e) => setReference(e.target.value)} required>
          <option value="">Choose {service.toLowerCase()}</option>{availableLocations.map((place) => <option key={place.id} value={place.id}>{place.name}{place.seats ? ` · ${place.seats} seats` : ""}</option>)}
        </select></label>
        <button className="button-primary" type="submit">Create order</button>
      </form>
      <p className="form-message" role="status">{message}</p>
      <p className="muted small-note">Creating an order marks its selected table or room Occupied. The same order appears in Billing; no real payment is processed.</p>
    </section>

    <section className="card">
      <div className="card-heading"><div><p className="section-label">KITCHEN</p><h2>Kitchen order tickets</h2></div><span className="sample-label">{orders.length} tickets</span></div>
      {orders.length ? <div className="kot-grid">{orders.map((order) => <article className="kot-ticket" key={order.id}>
        <div className="card-heading"><h3>{order.id}</h3><span className={`status-pill status-${order.status.toLowerCase()}`}>{order.status}</span></div>
        <p className="muted">{order.service}: {order.reference} · {new Date(order.createdAt).toLocaleString()}</p>
        <ul>{order.items.map((item) => <li key={item.id}>{item.quantity} × {item.name}</li>)}</ul>
        <p className="order-total">Bill total <strong>{money(order.total)}</strong></p>
        {order.status !== "Served" && <button className="button-secondary" type="button" onClick={() => advanceOrder(order)}>Mark {ORDER_STATUSES[ORDER_STATUSES.indexOf(order.status) + 1]}</button>}
      </article>)}</div> : <p className="muted">New orders will appear here as kitchen tickets.</p>}
    </section>
  </div>;
}
