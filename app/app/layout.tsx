import { AppOpenAnimation } from '@/components/app-shell/AppOpenAnimation'

export default function AppSectionLayout({ children }: { children: React.ReactNode }) {
  return <AppOpenAnimation>{children}</AppOpenAnimation>
}
