/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { MapelPage } from './pages/MapelPage';
import { BabListPage } from './pages/BabListPage';
import { BabDetailPage } from './pages/BabDetailPage';
import { SecureExamPage } from './pages/SecureExamPage';
import { PrintCenterPage } from './pages/PrintCenterPage';
import { ProgressPage } from './pages/ProgressPage';
import { SettingsPage } from './pages/SettingsPage';
import { AboutPage } from './pages/AboutPage';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/mapel" element={<MapelPage />} />
            <Route path="/mapel/:mapelId" element={<BabListPage />} />
            <Route path="/mapel/:mapelId/bab/:babNo" element={<BabDetailPage />} />
            <Route path="/ujian/:subBabId" element={<SecureExamPage />} />
            <Route path="/cetak" element={<PrintCenterPage />} />
            <Route path="/progres" element={<ProgressPage />} />
            <Route path="/pengaturan" element={<SettingsPage />} />
            <Route path="/tentang" element={<AboutPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AppProvider>
  );
}
