import { CallToAction } from "@/components/CallToAction";
import { Hero } from "@/components/Hero";
import { HomeSkills } from "@/components/HomeSkills";
import { HowItWorks } from "@/components/HowItWorks";

export default function HomePage() {
  return (
    <>
      <Hero />
      <HomeSkills />
      <HowItWorks />
      <CallToAction />
    </>
  );
}
