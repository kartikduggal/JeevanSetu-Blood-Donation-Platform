import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { SiteLayout } from './layouts/SiteLayout'
import { About } from './pages/AboutPage'
import { Admin } from './pages/AdminPage'
import { CentreDesk } from './pages/CentreDeskPage'
import { CampSubmit } from './pages/CampSubmitPage'
import { Camps } from './pages/CampsPage'
import { Donor } from './pages/DonorPage'
import { DonorDashboard } from './pages/DonorDashboardPage'
import { FindBlood } from './pages/FindBloodPage'
import { Home } from './pages/HomePage'
import { Login } from './pages/LoginPage'
import { Notifications } from './pages/NotificationsPage'
import { Organ } from './pages/OrganDonationPage'
import { Organization } from './pages/OrganizationPage'
import { OrganizationRegister } from './pages/OrganizationRegisterPage'
import { Resources } from './pages/ResourcesPage'
import { RequestBlood } from './pages/RequestBloodPage'
import { Eligibility } from './pages/EligibilityPage'

export default function App() {
  return <BrowserRouter basename={import.meta.env.BASE_URL}><SiteLayout><Routes>
    <Route path="/" element={<Home/>}/>
    <Route path="/about" element={<About/>}/>
    <Route path="/blood-banks" element={<FindBlood/>}/>
    <Route path="/find-blood" element={<FindBlood/>}/>
    <Route path="/donate" element={<Donor/>}/>
    <Route path="/donor-dashboard" element={<DonorDashboard/>}/>
    <Route path="/notifications" element={<Notifications/>}/>
    <Route path="/camps" element={<Camps/>}/>
    <Route path="/organ-donation" element={<Organ/>}/>
    <Route path="/organization" element={<Organization/>}/>
    <Route path="/organization/register" element={<OrganizationRegister/>}/>
    <Route path="/organization/camps/new" element={<CampSubmit/>}/>
    <Route path="/centre-desk" element={<CentreDesk/>}/>
    <Route path="/admin" element={<Admin/>}/>
    <Route path="/login" element={<Login/>}/>
    <Route path="/resources" element={<Resources/>}/>
    <Route path="/request-blood" element={<RequestBlood/>}/>
    <Route path="/eligibility" element={<Eligibility/>}/>
    <Route path="*" element={<Home/>}/>
  </Routes></SiteLayout></BrowserRouter>
}
