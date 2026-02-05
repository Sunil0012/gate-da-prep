import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { SubjectsSection } from "@/components/SubjectsSection";
import { FeaturesSection } from "@/components/FeaturesSection";
import { MockTestsSection } from "@/components/MockTestsSection";
import { ProgressPreview } from "@/components/ProgressPreview";
import { CTASection } from "@/components/CTASection";
import { Footer } from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <Hero />
        <SubjectsSection />
        <FeaturesSection />
        <MockTestsSection />
        <ProgressPreview />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
