import "dotenv/config";
import { createApp } from "./app";
import { initializeOrdersStore } from "./features/orders/orders.repository";

const port = Number(process.env.PORT || 3000);

initializeOrdersStore();

const app = createApp();

app.listen(port, () => {
  console.log(`Order Management Backend is running on http://localhost:${port}`);
});
