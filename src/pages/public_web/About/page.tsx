import bannerImage from "../../../assets/images/banner.jpg";
import smartbinImage from "../../../assets/images/smartbin2.jpg";
import {
  AboutHero,
  AboutWhatIs,
  AboutHowItWorks,
  AboutSummary,
  AboutBenefits,
  AboutCTA,
} from "../../../components/public_web/about";
import { usePageContent } from "../../../hooks/usePageContent";

const visionText =
  "To contribute to cleaner, smarter, and more sustainable cities through connected waste management technology.";
const missionText =
  "To provide smart technology that helps organizations monitor waste more effectively, improve collection management, and make better use of data.";

export function About() {
  const { getSection } = usePageContent("about");
  const hero = getSection("hero", {
    heading:
      "Building smarter and cleaner cities with connected waste intelligence",
    body: "SmartBin brings sensors, live data, and actionable insights together so teams can monitor waste more effectively and respond faster.",
  });

  return (
    <>
      <AboutHero
        bannerImage={hero.imageUrl || bannerImage}
        heading={hero.heading}
        body={hero.body}
      />
      <AboutWhatIs smartbinImage={smartbinImage} />
      <AboutHowItWorks />
      <AboutSummary visionText={visionText} missionText={missionText} />
      <AboutBenefits />
      <AboutCTA />
    </>
  );
}
