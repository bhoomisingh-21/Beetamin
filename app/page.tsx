import { auth } from '@clerk/nextjs/server'
import type { Metadata } from 'next'
import Navbar from "@/components/sections/Navbar";
import Hero from "@/components/sections/Hero";
import Experts from "@/components/sections/Experts";
import BuiltForYou from "@/components/sections/BuiltForYou";
import ProblemSection from "@/components/sections/ProblemSection";
import Comparison from "@/components/sections/Comparison";
import HowItWorks from "@/components/sections/HowItWorks";
import StatsSection from "@/components/sections/StatsSection";
import PricingSection from "@/components/sections/PricingSection";
import Testimonials from "@/components/sections/Testimonials";
import ReferralBanner from "@/components/sections/ReferralBanner";
import FAQ from "@/components/sections/FAQ";
import Footer from "@/components/sections/Footer";
import { HomePageSeoHead } from "@/components/seo/HomePageSeoHead";
import { SitelinkDiscovery } from "@/components/seo/SitelinkDiscovery";
import ScrollProgress from "@/components/ScrollProgress";
import StickyMobileCTA from "@/components/sections/StickyMobileCTA";
import { NativeEntryRedirect } from "@/components/native/NativeEntryRedirect";
import { hasActiveFullPlanPurchase } from "@/lib/plan-access";
import { buildPageMetadata } from '@/lib/seo-metadata'

export function generateMetadata(): Metadata {
  return buildPageMetadata({
    title: 'Free Deficiency Assessment + ₹39 PDF Report',
    description:
      'Take a free 7-question deficiency assessment. Get a 12-page personalised PDF covering Vitamin D, Iron, B12 & Omega-3 with an Indian meal plan — for ₹39.',
    path: '/',
    absoluteTitle: true,
  })
}

export default async function Home() {
  const { userId } = await auth()
  const hasFullPlan = userId ? await hasActiveFullPlanPurchase(userId) : false

  return (
    <div className="home-page min-h-screen bg-white text-[#1A1A1A]">
      <HomePageSeoHead />
      <ScrollProgress />
      <Navbar />
      <Hero />
      <Experts />
      <BuiltForYou />
      <ProblemSection />
      <Comparison />
      <HowItWorks />
      <StatsSection />
      <PricingSection hasFullPlan={hasFullPlan} />
      <Testimonials />
      <ReferralBanner />
      <FAQ />
      <SitelinkDiscovery />
      <Footer />
      <StickyMobileCTA />
      <NativeEntryRedirect />
    </div>
  );
}
