import { lazy } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import AdminLayout from "../layouts/AdminLayout";
import ProtectedRoute from "../components/ProtectedRoute";
import CustomerProtectedRoute from "../components/CustomerProtectedRoute";

// Storefront
import Home from "../pages/Home";
import Shop from "../pages/Shop";
import ProductDetail from "../pages/ProductDetail";
import Cart from "../pages/Cart";
import Checkout from "../pages/Checkout";
import About from "../pages/About";
import Contact from "../pages/Contact";
import CustomerLogin from "../pages/CustomerLogin";
import CustomerRegister from "../pages/CustomerRegister";
import NotFound from "../pages/NotFound";

// Customer account
import AccountLayout from "../features/account/AccountLayout";
import Orders from "../features/account/Orders";
import OrderDetail from "../features/account/OrderDetail";
import Wishlist from "../features/account/Wishlist";
import Profile from "../features/account/Profile";

// Admin
import AdminLogin from "../pages/admin/Login";
const Dashboard = lazy(() => import("../features/admin/dashboard/Dashboard"));
const CategoriesList = lazy(() => import("../features/admin/categories/CategoriesList"));
const SubCategoriesList = lazy(() => import("../features/admin/subcategories/SubCategoriesList"));
const BrandsList = lazy(() => import("../features/admin/brands/BrandsList"));
const SuppliersList = lazy(() => import("../features/admin/suppliers/SuppliersList"));
const SupplierPerformance = lazy(() => import("../features/admin/suppliers/SupplierPerformance"));
const ItemsList = lazy(() => import("../features/admin/items/ItemsList"));
const OrdersList = lazy(() => import("../features/admin/orders/OrdersList"));
const AdminOrderDetail = lazy(() => import("../features/admin/orders/OrderDetail"));
const InventoryPage = lazy(() => import("../features/admin/inventory/InventoryPage"));
const GrnList = lazy(() => import("../features/admin/grn/GrnList"));
const GrnCreate = lazy(() => import("../features/admin/grn/GrnCreate"));
const CustomersList = lazy(() => import("../features/admin/customers/CustomersList"));
const ReviewsList = lazy(() => import("../features/admin/customers/ReviewsList"));
const WishlistInsights = lazy(() => import("../features/admin/customers/WishlistInsights"));
const Reports = lazy(() => import("../features/admin/reports/Reports"));
const AdminUsers = lazy(() => import("../features/admin/users/AdminUsers"));

export const routes = [
  {
    path: "/",
    element: <MainLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: "shop", element: <Shop /> },
      { path: "product/:id", element: <ProductDetail /> },
      { path: "about", element: <About /> },
      { path: "contact", element: <Contact /> },
      { path: "cart", element: <Cart /> },
      {
        path: "checkout",
        element: (
          <CustomerProtectedRoute>
            <Checkout />
          </CustomerProtectedRoute>
        ),
      },
      {
        path: "account",
        element: (
          <CustomerProtectedRoute>
            <AccountLayout />
          </CustomerProtectedRoute>
        ),
        children: [
          { index: true, element: <Navigate to="orders" replace /> },
          { path: "orders", element: <Orders /> },
          { path: "orders/:orderNumber", element: <OrderDetail /> },
          { path: "wishlist", element: <Wishlist /> },
          { path: "profile", element: <Profile /> },
        ],
      },
      { path: "*", element: <NotFound /> },
    ],
  },
  { path: "/customer/login", element: <CustomerLogin /> },
  { path: "/customer/register", element: <CustomerRegister /> },

  { path: "/admin/login", element: <AdminLogin /> },
  {
    path: "/admin",
    element: (
      <ProtectedRoute>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Dashboard /> },
      { path: "items", element: <ItemsList /> },
      { path: "products/categories", element: <CategoriesList /> },
      { path: "products/subcategories", element: <SubCategoriesList /> },
      { path: "products/brands", element: <BrandsList /> },
      { path: "orders", element: <OrdersList /> },
      { path: "orders/:id", element: <AdminOrderDetail /> },
      { path: "inventory", element: <InventoryPage /> },
      { path: "grn", element: <GrnList /> },
      { path: "grn/new", element: <GrnCreate /> },
      { path: "suppliers", element: <SuppliersList /> },
      { path: "suppliers/performance", element: <SupplierPerformance /> },
      { path: "customers", element: <CustomersList /> },
      { path: "customers/reviews", element: <ReviewsList /> },
      { path: "customers/wishlist", element: <WishlistInsights /> },
      { path: "reports", element: <Reports /> },
      { path: "users", element: <AdminUsers /> },
      { path: "*", element: <NotFound admin /> },
    ],
  },
];

export const router = createBrowserRouter(routes);
