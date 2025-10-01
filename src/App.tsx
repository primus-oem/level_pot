import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import HomePage from "./pages/HomePage";
import VideoPage from "./pages/VideoPage";
import Navbar from "./components/Navbar";
import styles from "./styles/App.module.scss";

const App: React.FC = () => {
  return (
    <div className={styles.appRoot}>
      <BrowserRouter>
        <Navbar />
        <div className={styles.mainContent}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/video/:id" element={<VideoPage />} />
          </Routes>
        </div>
      </BrowserRouter>
    </div>
  );
};

export default App;
