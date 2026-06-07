const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

app.post("/api/predict", (req, res) => {
  const { cgpa } = req.body;
  let score = Number(cgpa) * 10;
  if (score > 100) score = 100;
  res.json({ probability: score });
});

app.listen(5000, () => console.log("Server running"));
