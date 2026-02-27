import { DashboardLayout } from '@/components/DashboardLayout'
import { ProfileProvider } from '@/components/ProfileProvider'

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <ProfileProvider>
      <DashboardLayout>{children}</DashboardLayout>
    </ProfileProvider>
  )
}
