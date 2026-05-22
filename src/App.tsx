import { useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { KanaPage } from './pages/KanaPage'
import { KanjiPage } from './pages/KanjiPage'
import { VocabularyPage } from './pages/VocabularyPage'
import { GrammarPage } from './pages/GrammarPage'
import { ReviewPage } from './pages/ReviewPage'
import { useTheme } from './store/useTheme'

export default function App() {
  const { dark } = useTheme()

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/hiragana" element={<KanaPage type="hiragana" />} />
          <Route path="/katakana" element={<KanaPage type="katakana" />} />
          <Route path="/kanji" element={<KanjiPage />} />
          <Route path="/vocabulary" element={<VocabularyPage />} />
          <Route path="/grammar" element={<GrammarPage />} />
          <Route path="/review" element={<ReviewPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}
