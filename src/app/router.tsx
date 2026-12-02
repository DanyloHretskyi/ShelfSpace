import { Navigate, Outlet, Route, Routes, useParams } from 'react-router-dom'
import { useSession } from './providers/contexts'
import { Spinner } from '../ui'
import { LoginPage } from '../pages/LoginPage/LoginPage'
import { ProfilePage } from '../pages/ProfilePage/ProfilePage'
import { EditProfilePage } from '../pages/EditProfilePage/EditProfilePage'
import { ShelvesPage } from '../pages/ShelvesPage/ShelvesPage'
import { ShelfPage } from '../pages/ShelfPage/ShelfPage'
import { AddItemPage } from '../pages/AddItemPage/AddItemPage'
import { ExplorePage } from '../pages/ExplorePage/ExplorePage'
import { UserProfilePage } from '../pages/UserProfilePage/UserProfilePage'
import { ItemDetailsPage } from '../pages/ItemDetailsPage/ItemDetailsPage'
import { EditItemPage } from '../pages/EditItemPage/EditItemPage'
import { NotFound } from '../pages/shared'
function Guard() {
  const { user, loading } = useSession()
  if (loading) return <Spinner />
  return user ? <Outlet /> : <Navigate to="/login" replace />
}
function AddRoute() {
  const { shelfId } = useParams()
  return <AddItemPage key={shelfId} />
}
export function AppRoutes() {
  const { user } = useSession()
  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to={user ? '/profile' : '/login'} replace />}
      />
      <Route path="/login" element={<LoginPage />} />
      <Route element={<Guard />}>
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/profile/edit" element={<EditProfilePage />} />
        <Route path="/profile/items/add" element={<AddRoute />} />
        <Route path="/shelves" element={<ShelvesPage />} />
        <Route path="/shelves/:shelfId" element={<ShelfPage />} />
        <Route path="/shelves/:shelfId/add" element={<AddRoute />} />
        <Route
          path="/saved"
          element={<Navigate to="/profile?tab=saved" replace />}
        />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/users/:userId" element={<UserProfilePage />} />
        <Route path="/items/:itemId" element={<ItemDetailsPage />} />
        <Route path="/items/:itemId/edit" element={<EditItemPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
