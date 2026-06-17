import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { MainLayout } from './components/layout/MainLayout';
import Dashboard from './pages/Dashboard';
import ContractsList from './pages/ContractsList';
import NewContract from './pages/NewContract';
import ContractDetail from './pages/ContractDetail';
import ContractReview from './pages/ContractReview';
import ContractSigning from './pages/ContractSigning';
import Statistics from './pages/Statistics';
import Profile from './pages/Profile';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/contracts" element={<ContractsList />} />
          <Route path="/contracts/new" element={<NewContract />} />
          <Route path="/contracts/:id" element={<ContractDetail />} />
          <Route path="/contracts/:id/review" element={<ContractReview />} />
          <Route path="/contracts/:id/signing" element={<ContractSigning />} />
          <Route path="/statistics" element={<Statistics />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
      </Routes>
    </Router>
  );
}
