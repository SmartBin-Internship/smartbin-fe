import { Routes, Route } from "react-router-dom";

// Pages
import { Home } from "../pages/public_web/Home/page";
import { About } from "../pages/public_web/About/page";
import { Contact } from "../pages/public_web/Contact/page";
import { LiveMap } from "../pages/public_web/LiveMap/page";
import { Products } from "../pages/public_web/products/page";
import { ProductDetail } from "../pages/public_web/products/productDetail/page";
import { NotFound } from "../pages/public_web/NotFound/page";

export default function PublicWebRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/live-map" element={<LiveMap />} />
      <Route path="/products" element={<Products />} />
      <Route path="/products/:id" element={<ProductDetail />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}