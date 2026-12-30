import { useState } from "react";
import { getLocalOrders, saveLocalOrders } from "../data/localStore.js";
import { markOrderBilled } from "../data/orderWorkflow.js";

const rupees = (value) => `₹${Number(value).toLocaleString("en-IN")}`;

export function BillingPage() {
  const [orders, setOrders] = useState(getLocalOrders);
  const [message, setMessage] = useState("");
  const unbilled = orders.filter((order) => order.billingStatus !== "Billed");
  const billedAmount = orders.filter((order) => order.billingStatus === "Billed")
    .reduce((sum, order) => sum + Number(order.total || 0), 0);

  function markBilled(id) {
    const next = markOrderBilled(orders, id, new Date().toISOString());
    if (saveLocalOrders(next)) { setOrders(next); setMessage("Bill marked as billed in this demo."); }
    else setMessage("Could not save the billing update.");
  }

  return <div className="page-stack">
    <section className="page-heading"><div><p className="section-label">BILLING</p><h1>Order bills</h1><p className="muted">Bills are created from orders and their saved cart totals.</p></div><span className="sample-label">Demo billing · no payment</span></section>
    <div className="kpi-grid billing-summary"><article className="card kpi-card"><p className="muted">Unbilled orders</p><strong>{unbilled.length}</strong></article><article className="card kpi-card"><p className="muted">Billed total</p><strong>{rupees(billedAmount)}</strong></article></div>
    <section className="card"><p className="form-message" role="status">{message}</p><div className="staff-table-wrap"><table className="staff-table"><thead><tr><th>Bill/order</th><th>Location</th><th>Items</th><th>Total</th><th>Bill status</th><th>Action</th></tr></thead>
      <tbody>{orders.map((order) => <tr key={order.id}><td>{order.id}</td><td>{order.service}: {order.reference}</td><td>{order.items.reduce((sum, item) => sum + item.quantity, 0)}</td><td>{rupees(order.total)}</td><td>{order.billingStatus || "Unbilled"}</td>
        <td>{order.billingStatus === "Billed" ? "—" : <button className="text-button" type="button" onClick={() => markBilled(order.id)}>Mark billed</button>}</td></tr>)}
        {orders.length === 0 && <tr><td colSpan="6">No orders yet. Create an order first.</td></tr>}</tbody>
    </table></div><p className="muted small-note">Mark billed only records demo bill status. No card, cash, tax, invoice number, or payment transaction is processed.</p></section>
  </div>;
}
