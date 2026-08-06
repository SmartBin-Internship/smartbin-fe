import bannerImage from "../../../assets/images/banner.jpg";
import smartbinImage from "../../../assets/images/smartbin2.jpg";
import {
  AboutHero,
  AboutWhatIs,
  AboutHowItWorks,
  AboutProblems,
  AboutFocus,
  AboutSummary,
  AboutObjectives,
  AboutBenefits,
  AboutSupport,
  AboutOrganization,
  AboutCTA,
} from "../../../components/public_web/about";

const visionText =
  "To contribute to cleaner, smarter, and more sustainable cities through connected waste management technology.";
const missionText =
  "To provide smart technology that helps organizations monitor waste more effectively, improve collection management, and make better use of data.";

export function About() {
  return (
    <>
      <AboutHero bannerImage={bannerImage} />
      <AboutWhatIs smartbinImage={smartbinImage} />
      <AboutHowItWorks />
      <AboutProblems />
      <AboutFocus />
      <AboutSummary visionText={visionText} missionText={missionText} />
      <AboutObjectives />
      <AboutBenefits />
      <AboutSupport />
      <AboutOrganization />
      <AboutCTA />
    </>
  );
}
