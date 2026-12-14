import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/Hero';
import { ScrollStackShowcase } from '@/components/ScrollStackShowcase';
import { HorizontalScrollShowcase } from '@/components/HorizontalScrollShowcase';
import { TrustLogos } from '@/components/TrustLogos';
import { PaymentsStackSection } from '@/components/PaymentsStackSection';
import { Features } from '@/components/Features';
import { AIPostMaker } from '@/components/AIPostMaker';
import { AIPhotoshoot } from '@/components/AIPhotoshoot';
import { AIAvatar } from '@/components/AIAvatar';
import { AISection } from '@/components/AISection';
import { Automation } from '@/components/Automation';
import { HowItWorks } from '@/components/HowItWorks';
import { Testimonials } from '@/components/Testimonials';
import { Examples } from '@/components/Examples';
import { Pricing } from '@/components/Pricing';
import { Blog } from '@/components/Blog';
import { Contact } from '@/components/Contact';
import { Footer } from '@/components/Footer';
import { ScrollToHash } from '@/components/ScrollToHash';
import { NewUserSignInGate } from '@/components/auth/NewUserSignInGate';

export default function Home() {
  return (
    <main className="min-h-screen bg-background selection:bg-primary/30 selection:text-white overflow-x-clip">
      <NewUserSignInGate />
      <ScrollToHash />
      <Navbar />
      <Hero />
      <ScrollStackShowcase />
      <HorizontalScrollShowcase />
      <PaymentsStackSection />
      <TrustLogos />
      <Features />
      <AIPostMaker />
      <AIPhotoshoot />
      <AIAvatar />
      <HowItWorks />
      <Testimonials />
      <Automation />
      {/* <Examples /> */}
      <Pricing />
      <Blog />
      <Contact />
      <Footer />
    </main>
  );
}
