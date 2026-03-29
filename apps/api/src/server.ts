import { serve } from "h3";
import { createApp } from "./app.ts";

const app = createApp();

serve(app, { port: 3000 });

console.log("Server running at http://localhost:3000");
