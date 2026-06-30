import { sequelize } from "./config/database.js";
import "./models/index.js";

await sequelize.authenticate();
await sequelize.sync({ alter: true });
console.log("Database synced");
await sequelize.close();
