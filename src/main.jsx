import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { RouterProvider } from "react-router";
import "./index.css";
import AuthProvider from "./lib/Providers/AuthProvider";
import { store } from "./redux/store";
import router from "./routes";
import ContextProvider from "./lib/Providers/ContextProvider";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <ContextProvider>
        <AuthProvider>
          <RouterProvider router={router} />
        </AuthProvider>
      </ContextProvider>
    </Provider>
  </StrictMode>
);
