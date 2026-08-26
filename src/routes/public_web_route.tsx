import type { RouteObject } from "react-router-dom";
// Pages
import { Home } from "../pages/public_web/Home/page";
import { About } from "../pages/public_web/About/page";
import { Contact } from "../pages/public_web/Contact/page";
import { ContactMessage } from "../pages/public_web/ContactMessage/page";
import { FAQs } from "../pages/public_web/FAQs/page";
import { LiveMap } from "../pages/public_web/LiveMap/page";
import { Products } from "../pages/public_web/products/page";
import { ProductDetail } from "../pages/public_web/products/productDetail/page";
import { NotFound } from "../pages/public_web/NotFound/page";
import { PublicLayout } from "../layouts/public_web/PublicLayout";

export const publicRoutes: RouteObject[] = [
  {
    element: <PublicLayout />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/about", element: <About /> },
      { path: "/contact", element: <Contact /> },
      { path: "/contact/message", element: <ContactMessage /> },
      { path: "/faqs", element: <FAQs /> },
      { path: "/live-map", element: <LiveMap /> },
      { path: "/smart-bin-network", element: <LiveMap /> },
      { path: "/products", element: <Products /> },
      { path: "/products/:id", element: <ProductDetail /> },
      { path: "*", element: <NotFound /> },
    ],
  },
];
