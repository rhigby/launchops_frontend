import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // Deploying under https://rhigby.com/launchops/
  base: "/launchops/",
  plugins: [react()],
  server: { port: 5173 }
});
