export const ORDER_STATUSES = ["New", "Preparing", "Ready", "Served"];

export function filterMenuItems(menu, { search = "", category = "All", availability = "available" } = {}) {
  const query = search.trim().toLowerCase();
  return menu.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(query);
    const matchesCategory = category === "All" || item.category === category;
    return matchesSearch && matchesCategory && (availability === "all" || item.available);
  });
}

export function calculateCartTotal(cart) {
  return cart.reduce((sum, line) => sum + Number(line.price) * Number(line.quantity), 0);
}

export function reserveLocation(locations, locationType, locationId) {
  const entries = locations?.[locationType];
  if (!Array.isArray(entries)) return null;
  const selected = entries.find((place) => place.id === locationId && place.status === "Available");
  if (!selected) return null;
  return {
    ...locations,
    [locationType]: entries.map((place) => place.id === locationId
      ? { ...place, status: "Occupied" }
      : place),
  };
}

export function createOrderRecord({ id, createdAt, cart, service, locationType, location }) {
  return {
    id,
    createdAt,
    items: cart.map(({ id: itemId, name, price, quantity }) => ({ id: itemId, name, price, quantity })),
    service,
    reference: location.name,
    locationId: location.id,
    locationType,
    total: calculateCartTotal(cart),
    status: "New",
    billingStatus: "Unbilled",
  };
}

export function advanceOrderStatus(orders, orderId) {
  return orders.map((order) => {
    if (order.id !== orderId) return order;
    const index = ORDER_STATUSES.indexOf(order.status);
    return index < 0 || index >= ORDER_STATUSES.length - 1
      ? order
      : { ...order, status: ORDER_STATUSES[index + 1] };
  });
}

export function markOrderBilled(orders, orderId, billedAt) {
  return orders.map((order) => order.id === orderId && order.billingStatus !== "Billed"
    ? { ...order, billingStatus: "Billed", billedAt }
    : order);
}
