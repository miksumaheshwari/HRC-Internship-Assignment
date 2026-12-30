import assert from "node:assert/strict";
import test from "node:test";
import { getLocalMenu, getLocalOrders, getLocalLocations, saveLocalMenu, saveLocalOrders, saveLocalLocations } from "../src/data/localStore.js";
import {
  advanceOrderStatus,
  calculateCartTotal,
  createOrderRecord,
  filterMenuItems,
  markOrderBilled,
  ORDER_STATUSES,
  reserveLocation,
} from "../src/data/orderWorkflow.js";

function createStorage() {
  const values = new Map();
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); },
  };
}

const menu = [
  { id: "dosa", name: "Masala dosa", category: "Meals", price: 160, available: true },
  { id: "coffee", name: "Filter coffee", category: "Drinks", price: 80, available: true },
  { id: "lassi", name: "Mango lassi", category: "Drinks", price: 110, available: false },
];

test("menu search, category, and availability filters combine correctly", () => {
  assert.deepEqual(filterMenuItems(menu, { search: "  dosa " }).map((item) => item.id), ["dosa"]);
  assert.deepEqual(filterMenuItems(menu, { category: "Drinks" }).map((item) => item.id), ["coffee"]);
  assert.deepEqual(filterMenuItems(menu, { category: "Drinks", availability: "all" }).map((item) => item.id), ["coffee", "lassi"]);
  assert.deepEqual(filterMenuItems(menu, { search: "no match" }), []);
});

test("cart totals include each line quantity", () => {
  assert.equal(calculateCartTotal([
    { price: 160, quantity: 2 },
    { price: 80, quantity: 1 },
  ]), 400);
});

test("menu additions and price edits persist, and deleted items disappear", () => {
  globalThis.localStorage = createStorage();
  const initial = [{ id: "coffee", name: "Filter coffee", category: "Drinks", price: 80, available: true }];
  assert.deepEqual(getLocalMenu(initial), initial);
  const updated = [...initial, { id: "tea", name: "Masala tea", category: "Drinks", price: 60, available: true }]
    .map((item) => item.id === "coffee" ? { ...item, price: 95 } : item);
  assert.equal(saveLocalMenu(updated), true);
  assert.equal(getLocalMenu(initial).find((item) => item.id === "coffee").price, 95);
  const deleted = updated.filter((item) => item.id !== "tea");
  assert.equal(saveLocalMenu(deleted), true);
  assert.deepEqual(getLocalMenu(initial).map((item) => item.id), ["coffee"]);
});

test("order, location, KOT status, and billing persist as one workflow", () => {
  globalThis.localStorage = createStorage();
  const initialLocations = {
    tables: [{ id: "table-1", name: "Table 1", status: "Available" }],
    rooms: [{ id: "room-1", name: "Room 1", status: "Available" }],
  };
  const cart = [
    { id: "dosa", name: "Masala dosa", price: 160, quantity: 2 },
    { id: "coffee", name: "Filter coffee", price: 80, quantity: 1 },
  ];
  const table = initialLocations.tables[0];
  const reserved = reserveLocation(initialLocations, "tables", table.id);
  assert.equal(reserved.tables[0].status, "Occupied");
  assert.equal(reserveLocation(reserved, "tables", table.id), null, "occupied tables cannot be reserved twice");
  const room = initialLocations.rooms[0];
  const roomReservation = reserveLocation(initialLocations, "rooms", room.id);
  assert.equal(roomReservation.rooms[0].status, "Occupied");

  const order = createOrderRecord({
    id: "DF-test-1",
    createdAt: "2026-01-01T12:00:00.000Z",
    cart,
    service: "Table",
    locationType: "tables",
    location: table,
  });
  assert.equal(order.total, 400);
  assert.equal(order.status, "New");
  assert.equal(order.billingStatus, "Unbilled");
  const roomOrder = createOrderRecord({
    id: "DF-test-2",
    createdAt: "2026-01-01T12:05:00.000Z",
    cart,
    service: "Room",
    locationType: "rooms",
    location: room,
  });
  assert.equal(roomOrder.service, "Room");
  assert.equal(roomOrder.locationType, "rooms");
  assert.equal(saveLocalLocations(reserved), true);
  assert.equal(saveLocalOrders([order, roomOrder]), true);
  assert.equal(getLocalLocations(initialLocations).tables[0].status, "Occupied");

  let orders = getLocalOrders();
  for (const status of ORDER_STATUSES.slice(1)) {
    orders = advanceOrderStatus(orders, order.id);
    assert.equal(orders[0].status, status);
    assert.equal(saveLocalOrders(orders), true);
    assert.equal(getLocalOrders()[0].status, status);
  }
  assert.equal(advanceOrderStatus(orders, order.id)[0].status, "Served", "served orders stay final");

  orders = markOrderBilled(orders, order.id, "2026-01-01T13:00:00.000Z");
  assert.equal(saveLocalOrders(orders), true);
  const saved = getLocalOrders()[0];
  assert.equal(saved.billingStatus, "Billed");
  assert.equal(saved.total, 400);
  assert.equal(saved.locationId, table.id);
});
