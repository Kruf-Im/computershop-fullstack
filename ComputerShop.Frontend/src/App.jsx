import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Root from './app/components/Root'
import AdminRoot from './app/components/AdminRoot'
import HomePage from './app/pages/HomePage'
import AuthorizationPage from './app/pages/AuthorizationPage'
import AccountPage from './app/pages/AccountPage'
import { PublicRoute } from './app/components/PublicRoute'
import { ProtectedRoute } from './app/components/ProtectedRoute'
import CartPage from './app/pages/CartPage'
import FavouritesPage from './app/pages/FavouritesPage'
import ComparisonPage from './app/pages/ComparisonPage'
import AboutPage from './app/pages/AboutPage'
import ContactsPage from './app/pages/ContactsPage'
import PaymentPage from './app/pages/PaymentPage'
import DeliveryPage from './app/pages/DeliveryPage'
import ProductDetailsPage from './app/pages/ProductDetailsPage'
import SearchPage from './app/pages/SearchPage'
import NotFoundPage from './app/pages/NotFoundPage'
import NotFoundAdminPage from './app/pages/admin/NotFoundAdminPage'
import ReviewsAdminPage from './app/pages/admin/ReviewsAdminPage'
import CheckoutPage from './app/pages/CheckoutPage'
import OrdersAdminPage from './app/pages/admin/OrdersAdminPage'
import ProductsAdminPage from './app/pages/admin/ProductsAdminPage'
import ProductCreateAdminPage from './app/pages/admin/ProductCreateAdminPage'
import ProductEditAdminPage from './app/pages/admin/ProductEditAdminPage'
import DashboardAdminPage from './app/pages/admin/DashboardAdminPage'
import { ModalProvider } from './app/context/ModalContext'

function App() {
  return (
    <ModalProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Root />}>
            <Route index element={<HomePage />} />
            <Route path='/account' element={
              <ProtectedRoute>
                <AccountPage />
              </ProtectedRoute>} />
            <Route path='/account/authorization'
              element={
                <PublicRoute>
                  <AuthorizationPage />
                </PublicRoute>} />
            <Route path='/cart' element={
              <ProtectedRoute>
                <CartPage />
              </ProtectedRoute>} />
            <Route path='/wishlist' element={
              <ProtectedRoute>
                <FavouritesPage />
              </ProtectedRoute>} />
            <Route path='/comparison' element={
              <ProtectedRoute>
                <ComparisonPage />
              </ProtectedRoute>} />
            <Route path='/checkout' element={
              <ProtectedRoute>
                <CheckoutPage />
              </ProtectedRoute>} />
            <Route path='/about' element={<AboutPage />} />
            <Route path='/contacts' element={<ContactsPage />} />
            <Route path='/payment' element={<PaymentPage />} />
            <Route path='/delivery' element={<DeliveryPage />} />
            <Route path='/product/:id' element={<ProductDetailsPage />} />
            <Route path='/search' element={<SearchPage />} />
            <Route path='*' element={<NotFoundPage />} />
          </Route>

          <Route path='/admin' element={<AdminRoot />}>
            <Route index element={<DashboardAdminPage />} />
            <Route path="products" element={<ProductsAdminPage />} />
            <Route path="products/create" element={<ProductCreateAdminPage />} />
            <Route path="products/edit/:id" element={<ProductEditAdminPage />} />
            <Route path="orders" element={<OrdersAdminPage />} />
            <Route path="reviews" element={<ReviewsAdminPage />} />
            <Route path='*' element={<NotFoundAdminPage />} />
          </Route>

        </Routes>
      </BrowserRouter>
    </ModalProvider>
  )
}

export default App
