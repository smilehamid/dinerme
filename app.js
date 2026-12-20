const express = require("express");
const fs = require("fs");
const path = require("path");

const restaurantController = require("./controller/restaurant.js");
const reservationController = require("./controller/reservation.js");

// create storage folders if they dont exist
for (const dir of ["restaurantList", "reservationList"]) {
  fs.mkdirSync(path.join(__dirname, "dao", "storage", dir), { recursive: true });
}

const app = express();
const port = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.send("DinerMe backend");
});

app.use("/restaurant", restaurantController);
app.use("/reservation", reservationController);

app.listen(port, () => {
  console.log(`App running on port ${port}`);
});
