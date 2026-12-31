import { Route, Routes, useParams } from 'react-router-dom';
import Home from './pages/Home.jsx';

function HomeRoute() {
  const { chatId } = useParams();
  return <Home initialChatId={chatId} />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/*" element={<HomeRoute />} />
    </Routes>
  );
}
