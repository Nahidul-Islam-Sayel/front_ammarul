import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

import { createBrowserRouter, RouterProvider } from "react-router-dom";

import AdminHome from "./components/Admin/AdminHome";
import AdminLogin from "./components/Admin/AdminLogin";
import MainLayout from "./Layout/MainLayout";
import Article from "./pages/Article";
import BooksPage from "./pages/BooksPage";
import Home from "./pages/Home";
import LecturesPage from "./pages/LecturesPage";
import NotFound from "./pages/NotFound";
import ProgramsPage from "./pages/ProgramsPage";

const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: "books", element: <BooksPage /> },
      { path: "lectures", element: <LecturesPage /> },
      { path: "programs", element: <ProgramsPage /> },
      { path: "articles", element: <Article /> },
    ],
  },
  // Admin routes (separate from MainLayout)
  {
    path: "/admin",
    element: <AdminLogin />,
  },
  {
    path: "/adminhome",
    element: <AdminHome />,
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);
