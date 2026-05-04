import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.tsx";
import "./index.css";
import "./i18n/index.ts";
import { AuthProvider } from "./context/AuthContext";
import { NotificationProvider } from "./context/NotificationContext";
import { ProductProvider } from "./context/ProductContext";
import { ChatProvider } from "./context/ChatContext";

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <AuthProvider>
      <NotificationProvider>
        <ProductProvider>
          <ChatProvider>
            <App />
          </ChatProvider>
        </ProductProvider>
      </NotificationProvider>
    </AuthProvider>
  </BrowserRouter>
);