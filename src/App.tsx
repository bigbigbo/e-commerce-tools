import { BrowserRouter, Routes, Route } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import Home from './pages/Home'
import ImageDownloader from './components/ImageDownloader'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="image-downloader" element={<ImageDownloader />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
