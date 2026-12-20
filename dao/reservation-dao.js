const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const folderPath = path.join(__dirname, "storage", "reservationList");

// create reservation + generate code
function create(reservation) {
  try {
    reservation.id = crypto.randomBytes(16).toString("hex");
    reservation.code = crypto.randomUUID().slice(0, 6).toUpperCase();
    const filePath = path.join(folderPath, `${reservation.id}.json`);
    fs.writeFileSync(filePath, JSON.stringify(reservation), "utf8");
    return reservation;
  } catch (error) {
    throw { code: "failedToCreateReservation", message: error.message };
  }
}

// get reservation
function get(reservationId) {
  try {
    const filePath = path.join(folderPath, `${reservationId}.json`);
    const fileData = fs.readFileSync(filePath, "utf8");
    return JSON.parse(fileData);
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw { code: "failedToReadReservation", message: error.message };
  }
}

// get reservation by code
function getByCode(code) {
  return list().find((r) => r.code === code) || null;
}

// update reservation
function update(reservation) {
  try {
    const current = get(reservation.id);
    if (!current) return null;
    const updated = { ...current, ...reservation };
    const filePath = path.join(folderPath, `${reservation.id}.json`);
    fs.writeFileSync(filePath, JSON.stringify(updated), "utf8");
    return updated;
  } catch (error) {
    throw { code: "failedToUpdateReservation", message: error.message };
  }
}

// remove reservation
function remove(reservationId) {
  try {
    const filePath = path.join(folderPath, `${reservationId}.json`);
    fs.unlinkSync(filePath);
    return {};
  } catch (error) {
    if (error.code === "ENOENT") return {};
    throw { code: "failedToRemoveReservation", message: error.message };
  }
}

// list reservations
function list(restaurantId) {
  try {
    const files = fs.readdirSync(folderPath).filter((f) => f.endsWith(".json"));
    const all = files.map((file) =>
      JSON.parse(fs.readFileSync(path.join(folderPath, file), "utf8"))
    );
    return restaurantId ? all.filter((r) => r.restaurantId === restaurantId) : all;
  } catch (error) {
    throw { code: "failedToListReservations", message: error.message };
  }
}

module.exports = { create, get, getByCode, update, remove, list };
