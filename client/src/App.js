import React, { useState, useEffect } from "react";
import styled, { ThemeProvider } from "styled-components";
import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
  useLocation,
} from "react-router-dom";
import { lightTheme } from "./utils/Theme";
import Navbar from "./components/Navbar";
import OverviewHome from "./pages/OverviewHome";
import Home from "./pages/Home";
import ModelsPage from "./pages/ModelsPage";
import ChatPage from "./pages/ChatPage";
import SettingsPage from "./pages/SettingsPage";
import { GetPosts } from "./api";

const Shell = styled.div`
  min-height: 100dvh;
  width: 100%;
  display: flex;
  background-color: ${({ theme }) => theme.bg};
  background-image: url("/hero-bg.jpg");
  background-size: cover;
  background-position: right center;
  background-repeat: no-repeat;
  background-attachment: fixed;
  color: ${({ theme }) => theme.text_primary};
  overflow-x: hidden;

  @media (max-width: 768px) {
    flex-direction: column;
    background-attachment: scroll;
    background-position: center top;
  }
`;

const MainArea = styled.div`
  flex: 1;
  min-width: 0;
  margin-left: 82px;
  display: flex;
  flex-direction: column;
  min-height: 100dvh;

  @media (max-width: 768px) {
    margin-left: 0;
    min-height: calc(100dvh - 58px);
    padding-bottom: calc(68px + env(safe-area-inset-bottom, 0px));
  }
`;

const TAB_TO_PATH = {
  home: "/",
  studio: "/studio",
  gallery: "/gallery",
  models: "/models",
  chat: "/chat",
  settings: "/settings",
};

const pathToTab = (pathname) => {
  if (pathname.startsWith("/studio") || pathname.startsWith("/generate")) {
    return "studio";
  }
  if (pathname.startsWith("/gallery")) return "gallery";
  if (pathname.startsWith("/models")) return "models";
  if (pathname.startsWith("/chat")) return "chat";
  if (pathname.startsWith("/settings")) return "settings";
  return "home";
};

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const activeTab = pathToTab(location.pathname);

  const [selectedModel, setSelectedModel] = useState("flux-1-schnell");
  const [authorName, setAuthorName] = useState(
    () => localStorage.getItem("zerokey_creator") || "ZeroKey Creator"
  );
  const [likedIds, setLikedIds] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("picaura_likes") || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });
  const [samplePhotos, setSamplePhotos] = useState([]);

  useEffect(() => {
    GetPosts()
      .then((res) => {
        const data = Array.isArray(res?.data?.data) ? res.data.data : [];
        const urls = data
          .slice(-3)
          .reverse()
          .map((p) =>
            typeof p.photo === "string" && p.photo.includes("/image/upload/")
              ? p.photo.replace("/image/upload/", "/image/upload/f_auto,q_auto,w_320/")
              : p.photo
          );
        setSamplePhotos(urls);
      })
      .catch(() => {});
  }, []);

  const handleTabChange = (tabId) => {
    navigate(TAB_TO_PATH[tabId] || "/");
  };

  const handleSaveCreator = (val) => {
    setAuthorName(val);
    localStorage.setItem("zerokey_creator", val);
  };

  const handleToggleLike = (id) => {
    if (!id) return;
    setLikedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      localStorage.setItem("picaura_likes", JSON.stringify(next));
      return next;
    });
  };

  const handleClearLikes = () => {
    setLikedIds([]);
    localStorage.removeItem("picaura_likes");
  };

  return (
    <Shell>
      <Navbar activeTab={activeTab} onTabChange={handleTabChange} />
      <MainArea>
        <Routes>
          <Route
            path="/"
            element={
              <OverviewHome
                onTabChange={handleTabChange}
                samplePhotos={samplePhotos}
              />
            }
          />
          <Route
            path="/studio"
            element={
              <Home
                activeTab="studio"
                onTabChange={handleTabChange}
                selectedModel={selectedModel}
                onSelectModel={setSelectedModel}
                authorName={authorName}
                likedIds={likedIds}
                onToggleLike={handleToggleLike}
              />
            }
          />
          <Route
            path="/gallery"
            element={
              <Home
                activeTab="gallery"
                onTabChange={handleTabChange}
                selectedModel={selectedModel}
                onSelectModel={setSelectedModel}
                authorName={authorName}
                likedIds={likedIds}
                onToggleLike={handleToggleLike}
              />
            }
          />
          <Route
            path="/models"
            element={
              <ModelsPage
                selectedModel={selectedModel}
                onSelectModel={setSelectedModel}
                onTabChange={handleTabChange}
              />
            }
          />
          <Route path="/chat" element={<ChatPage />} />
          <Route
            path="/settings"
            element={
              <SettingsPage
                authorName={authorName}
                onSaveCreator={handleSaveCreator}
                selectedModel={selectedModel}
                onSelectModel={setSelectedModel}
                likedCount={likedIds.length}
                onClearLikes={handleClearLikes}
              />
            }
          />
          <Route
            path="*"
            element={
              <OverviewHome
                onTabChange={handleTabChange}
                samplePhotos={samplePhotos}
              />
            }
          />
        </Routes>
      </MainArea>
    </Shell>
  );
}

function App() {
  return (
    <ThemeProvider theme={lightTheme}>
      <BrowserRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <AppContent />
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
