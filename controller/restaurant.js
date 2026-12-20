const express = require("express");
const router = express.Router();

const restaurantDao = require("../dao/restaurant-dao.js");
const reservationDao = require("../dao/reservation-dao.js");

// check if value is text and not empty
function isText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

// check if value is number bigger than 0
function isPositiveInt(value) {
  return Number.isInteger(value) && value > 0;
}

// create restaurant
router.post("/create", (req, res) => {
  try {
    const { name, address, capacity } = req.body;
    if (!isText(name) || !isText(address) || !isPositiveInt(capacity)) {
      return res.status(400).json({
        code: "invalidDtoIn",
        message: "name, address and capacity are required",
      });
    }
    const restaurant = restaurantDao.create({ name, address, capacity });
    res.json(restaurant);
  } catch (e) {
    res.status(500).json({ code: e.code, message: e.message });
  }
});

// get restaurant by id
router.get("/get", (req, res) => {
  try {
    const { id } = req.query;
    if (!isText(id)) {
      return res.status(400).json({ code: "invalidDtoIn", message: "id is required" });
    }
    const restaurant = restaurantDao.get(id);
    if (!restaurant) {
      return res.status(404).json({ code: "restaurantNotFound", message: `Restaurant ${id} not found` });
    }
    res.json(restaurant);
  } catch (e) {
    res.status(500).json({ code: e.code, message: e.message });
  }
});

// list all restaurants
router.get("/list", (req, res) => {
  try {
    res.json({ itemList: restaurantDao.list() });
  } catch (e) {
    res.status(500).json({ code: e.code, message: e.message });
  }
});

// update restaurant
router.post("/update", (req, res) => {
  try {
    const { id, name, address, capacity } = req.body;
    if (
      !isText(id) ||
      (name !== undefined && !isText(name)) ||
      (address !== undefined && !isText(address)) ||
      (capacity !== undefined && !isPositiveInt(capacity))
    ) {
      return res.status(400).json({
        code: "invalidDtoIn",
        message: "wrong input",
      });
    }
    const changes = { id };
    if (name !== undefined) changes.name = name;
    if (address !== undefined) changes.address = address;
    if (capacity !== undefined) changes.capacity = capacity;

    const updated = restaurantDao.update(changes);
    if (!updated) {
      return res.status(404).json({ code: "restaurantNotFound", message: `Restaurant ${id} not found` });
    }
    res.json(updated);
  } catch (e) {
    res.status(500).json({ code: e.code, message: e.message });
  }
});

// delete restaurant
router.post("/delete", (req, res) => {
  try {
    const { id } = req.body;
    if (!isText(id)) {
      return res.status(400).json({ code: "invalidDtoIn", message: "id is required" });
    }
    if (!restaurantDao.get(id)) {
      return res.status(404).json({ code: "restaurantNotFound", message: `Restaurant ${id} not found` });
    }
    if (reservationDao.list(id).length > 0) {
      return res.status(400).json({
        code: "restaurantHasReservations",
        message: "restaurant has reservations, cant delete it",
      });
    }
    restaurantDao.remove(id);
    res.json({});
  } catch (e) {
    res.status(500).json({ code: e.code, message: e.message });
  }
});

module.exports = router;
