//Import tags
import { Routes, Route } from 'react-router-dom'
import ProtectedRoute from './components/routing/ProtectedRoute'
import GuestRoute from './components/routing/GuestRoute'
import AppLayout from './components/layout/AppLayout'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import LoggedOutPage from './pages/LoggedOutPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import SetupPage from './pages/SetupPage'
import DashboardPage from './pages/DashboardPage'
import ToolPage from './pages/ToolPage'
import HistoryPage from './pages/HistoryPage'
import HistoryItemPage from './pages/HistoryItemPage'
import BudgetPage from './pages/BudgetPage'
import SettingsPage from './pages/SettingsPage'
import NotFoundPage from './pages/NotFoundPage'
import LandingPage from './pages/LandingPage'
import ImagePage from './pages/ImagePage'
import LearnPage from './pages/LearnPage'

export default function App() {
  return (
    <Routes>
      {/* Pages for people who are NOT logged in */}
      <Route element={<GuestRoute />}>
        {/* The welcome page; logged-in users go straight to their dashboard */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/logged-out" element={<LoggedOutPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Route>

         {/* Pages for people who ARE logged in */}
         <Route element={<ProtectedRoute />}>
         <Route path="/setup" element={<SetupPage />} />

          {/* These pages share the top navigation bar */}
          <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/history/:id" element={<HistoryItemPage />} />
          <Route path="/budget" element={<BudgetPage />} />
          <Route path="/learn" element={<LearnPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          {/* The six tools: one ToolPage, different words and colours */}
          <Route
            path="/create/facebook-ad"
            element={
              <ToolPage
                key="facebook-ad"
                contentType="facebook_ad"
                num="I"
                name="Facebook ad"
                title="Facebook ad"
                intro="A ready-to-post ad: headline, main text and a button label."
                buttonLabel="Write my ad"
                previewTitle="Your ad"
                tip="Lead with the benefit, not the product."
                dot="bg-sky"
                bar="border-t-sky"
              />
            }
          />
          <Route
            path="/create/captions"
            element={
              <ToolPage
                key="captions"
                contentType="social_caption"
                num="II"
                name="Captions"
                title="Social captions"
                intro="Three captions written in your brand's voice. Pick your favourite."
                buttonLabel="Write my captions"
                previewTitle="Your captions"
                tip="Ask a question at the end. People love to reply."
                dot="bg-lavender"
                bar="border-t-lavender"
              />
            }
          />
          <Route
            path="/create/hashtags"
            element={
              <ToolPage
                key="hashtags"
                contentType="hashtag_set"
                num="III"
                name="Hashtags"
                title="Hashtags"
                intro="A balanced set of tags to help new people find your posts."
                buttonLabel="Find my hashtags"
                previewTitle="Your hashtags"
                tip="Use 5 to 10 tags. More can look like spam."
                dot="bg-mint"
                bar="border-t-mint"
              />
            }
          />
          <Route
            path="/create/email-subjects"
            element={
              <ToolPage
                key="email-subjects"
                contentType="email_subject"
                num="IV"
                name="Email subjects"
                title="Email subject lines"
                intro="Five subject lines to get your emails opened."
                buttonLabel="Write my subject lines"
                previewTitle="Your subject lines"
                tip="Short wins. Aim for under 50 characters."
                dot="bg-peach"
                bar="border-t-peach"
              />
            }
          />
          <Route
            path="/create/campaign-plan"
            element={
              <ToolPage
                key="campaign-plan"
                contentType="campaign_strategy"
                num="V"
                name="4-week plan"
                title="4-week campaign plan"
                intro="A simple month of marketing, week by week."
                buttonLabel="Plan my month"
                previewTitle="Your 4-week plan"
                tip="Pick one goal for the month and stick to it."
                dot="bg-lemon"
                bar="border-t-lemon"
              />
            }
          />
          <Route path="/create/image" element={<ImagePage />} />
        </Route>
      </Route>

      {/* Any other address: a friendly "page not found" */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}