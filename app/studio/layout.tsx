export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-[10000] h-[100dvh] w-screen overflow-hidden bg-white text-[#111111]">
      {children}
    </div>
  )
}
