import dotenv from "dotenv";
dotenv.config();

import app from "./app.js";

app.listen(4000, () => {
  console.log(`Server running at port 4000`);
});