import { app } from "./app.js";
import { config } from "./config.js";
import { migrate } from "./db/migrate.js";

await migrate();
app.listen(config.port, () => {
  console.log(`API escuchando en http://localhost:${config.port}`);
});
