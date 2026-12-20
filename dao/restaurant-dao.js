const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const folderPath = path.join(__dirname, "storage", "restaurantList");

// create restaurant
function create(restaurant) {
  try {
    restaurant.id = crypto.randomBytes(16).toString("hex");
    const filePath = path.join(folderPath, `${restaurant.id}.json`);
    fs.writeFileSync(filePath, JSON.stringify(restaurant), "utf8");
    return restaurant;
  } catch (error) {
    throw { code: "failedToCreateRestaurant", message: error.message };
  }
}

// get restaurant
function get(restaurantId) {
  try {
    const filePath = path.join(folderPath, `${restaurantId}.json`);
    const fileData = fs.readFileSync(filePath, "utf8");
    return JSON.parse(fileData);
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw { code: "failedToReadRestaurant", message: error.message };
  }
}

// update restaurant
function update(restaurant) {
  try {
    const current = get(restaurant.id);
    if (!current) return null;
    const updated = { ...current, ...restaurant };
    const filePath = path.join(folderPath, `${restaurant.id}.json`);
    fs.writeFileSync(filePath, JSON.stringify(updated), "utf8");
    return updated;
  } catch (error) {
    throw { code: "failedToUpdateRestaurant", message: error.message };
  }
}

// remove restaurant
function remove(restaurantId) {
  try {
    const filePath = path.join(folderPath, `${restaurantId}.json`);
    fs.unlinkSync(filePath);
    return {};
  } catch (error) {
    if (error.code === "ENOENT") return {};
    throw { code: "failedToRemoveRestaurant", message: error.message };
  }
}

// list restaurants
function list() {
  try {
    const files = fs.readdirSync(folderPath).filter((f) => f.endsWith(".json"));
    return files.map((file) =>
      JSON.parse(fs.readFileSync(path.join(folderPath, file), "utf8"))
    );
  } catch (error) {
    throw { code: "failedToListRestaurants", message: error.message };
  }
}

module.exports = { create, get, update, remove, list };
