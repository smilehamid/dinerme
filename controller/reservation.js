const express = require("express");
const router = express.Router();

const reservationDao = require("../dao/reservation-dao.js");
const restaurantDao = require("../dao/restaurant-dao.js");

function isText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isPositiveInt(value) {
  return Number.isInteger(value) && value > 0;
}

// date format YYYY-MM-DD
function isDate(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !isNaN(Date.parse(value));
}

// time format HH:MM
function isTime(value) {
  return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

// create reservation
router.post("/create", (req, res) => {
  try {
    const { restaurantId, name, date, time, guests } = req.body;
    if (!isText(restaurantId) || !isText(name) || !isDate(date) || !isTime(time) || !isPositiveInt(guests)) {
      return res.status(400).json({
        code: "invalidDtoIn",
        message: "wrong input, check restaurantId, name, date, time and guests",
      });
    }
    if (!restaurantDao.get(restaurantId)) {
      return res.status(400).json({
        code: "restaurantDoesNotExist",
        message: `Restaurant ${restaurantId} does not exist`,
      });
    }
    const reservation = reservationDao.create({ restaurantId, name, date, time, guests });
    res.json(reservation);
  } catch (e) {
    res.status(500).json({ code: e.code, message: e.message });
  }
});

// get reservation by id or code
router.get("/get", (req, res) => {
  try {
    const { id, code } = req.query;
    if (!isText(id) && !isText(code)) {
      return res.status(400).json({ code: "invalidDtoIn", message: "id or code is required" });
    }
    const reservation = isText(id) ? reservationDao.get(id) : reservationDao.getByCode(code.toUpperCase());
    if (!reservation) {
      return res.status(404).json({ code: "reservationNotFound", message: "Reservation not found" });
    }
    res.json(reservation);
  } catch (e) {
    res.status(500).json({ code: e.code, message: e.message });
  }
});

// list reservations (can filter by restaurantId)
router.get("/list", (req, res) => {
  try {
    const { restaurantId } = req.query;
    res.json({ itemList: reservationDao.list(restaurantId) });
  } catch (e) {
    res.status(500).json({ code: e.code, message: e.message });
  }
});

// update reservation
router.post("/update", (req, res) => {
  try {
    const { id, date, time, guests } = req.body;
    if (
      !isText(id) ||
      (date !== undefined && !isDate(date)) ||
      (time !== undefined && !isTime(time)) ||
      (guests !== undefined && !isPositiveInt(guests))
    ) {
      return res.status(400).json({
        code: "invalidDtoIn",
        message: "wrong input",
      });
    }
    const changes = { id };
    if (date !== undefined) changes.date = date;
    if (time !== undefined) changes.time = time;
    if (guests !== undefined) changes.guests = guests;

    const updated = reservationDao.update(changes);
    if (!updated) {
      return res.status(404).json({ code: "reservationNotFound", message: `Reservation ${id} not found` });
    }
    res.json(updated);
  } catch (e) {
    res.status(500).json({ code: e.code, message: e.message });
  }
});

// cancel reservation by code
router.post("/delete", (req, res) => {
  try {
    const { code } = req.body;
    if (!isText(code)) {
      return res.status(400).json({ code: "invalidDtoIn", message: "code is required" });
    }
    const reservation = reservationDao.getByCode(code.toUpperCase());
    if (!reservation) {
      return res.status(404).json({ code: "reservationNotFound", message: `Reservation ${code} not found` });
    }
    reservationDao.remove(reservation.id);
    res.json({});
  } catch (e) {
    res.status(500).json({ code: e.code, message: e.message });
  }
});

module.exports = router;
