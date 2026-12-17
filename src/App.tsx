import { Navigate, Route, Routes, useParams } from 'react-router-dom'
import { CourseShell } from './components/shell/CourseShell'
import { firstLesson } from './data/course'

export default function App() {
  const first = firstLesson()
  return (
    <Routes>
      <Route path="/" element={<Navigate to={`/lesson/${first.slug}/1`} replace />} />
      <Route path="/lesson/:lessonId/:step" element={<CourseShell />} />
      <Route path="/chapter/:chapterId/:step" element={<LegacyChapterRedirect />} />
      <Route path="/defend" element={<Navigate to="/lesson/defense-habits/1" replace />} />
      <Route path="*" element={<Navigate to={`/lesson/${first.slug}/1`} replace />} />
    </Routes>
  )
}

function LegacyChapterRedirect() {
  const { chapterId = 'malware' } = useParams()
  const map: Record<string, string> = {
    malware: 'viruses',
    social: 'phishing',
    network: 'dos',
    vuln: 'sql-injection',
    other: 'brute-force',
  }
  const slug = map[chapterId] ?? 'what-is-cyberattack'
  return <Navigate to={`/lesson/${slug}/1`} replace />
}
