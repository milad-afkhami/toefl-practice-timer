import { BrowserRouter, Routes, Route } from "react-router-dom";
import { TimerProvider } from "./context/TimerContext";
import { SettingsProvider } from "./context/SettingsContext";
import { UserProvider } from "./context/UserContext";
import { Layout } from "./components/Layout";
import { SaveSessionModal } from "./components/SaveSessionModal";
import { Home } from "./pages/Home";
import { Library } from "./pages/Library";
import { Timer } from "./pages/Timer";
import { History } from "./pages/History";
import { Stats } from "./pages/Stats";
import { Settings } from "./pages/Settings";

function App() {
  return (
    <SettingsProvider>
      <UserProvider>
        <TimerProvider>
        <BrowserRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/library" element={<Library />} />
              <Route path="/timer" element={<Timer />} />
              <Route path="/history" element={<History />} />
              <Route path="/stats" element={<Stats />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </Layout>
          <SaveSessionModal />
        </BrowserRouter>
        </TimerProvider>
      </UserProvider>
    </SettingsProvider>
  );
}

export default App;
