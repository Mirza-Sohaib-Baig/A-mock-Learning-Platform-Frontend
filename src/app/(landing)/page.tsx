import { Header } from "./_components/header";
import { HeroSection } from "./_components/hero-section";
import { FeaturesSection } from "./_components/features-section";
import { FeatureSpotlight } from "./_components/feature-spotlight";
import { CourseSpotlight } from "./_components/course-spotlight";
import { TargetAudience } from "./_components/target-audience";
import { HowItWorks } from "./_components/how-it-works";
import { PricingSection } from "./_components/pricing-section";
import { Footer } from "./_components/footer";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <Header />
      
      {/* Main Content */}
      <main>
        {/* Hero Section */}
        <HeroSection />
        
        {/* Target Audience Section */}
        <TargetAudience />

        {/* Features Section */}
        <FeaturesSection />
        
        {/* How It Works Section */}
        <HowItWorks />
        
        {/* Feature Spotlight */}
        <FeatureSpotlight />
        
        {/* Course Spotlight */}
        <CourseSpotlight />
        
        {/* Pricing Section */}
        <PricingSection />
      </main>
      
      {/* Footer */}
      <Footer />
    </div>
  );
}
