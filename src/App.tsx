import { Navigate, Route, Routes } from 'react-router-dom'
import { ChapterView, DefendView } from './components/ChapterView'
import { Hero } from './components/Hero'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Hero />} />
      <Route path="/chapter/:chapterId/:step" element={<ChapterView />} />
      <Route path="/defend" element={<DefendView />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
