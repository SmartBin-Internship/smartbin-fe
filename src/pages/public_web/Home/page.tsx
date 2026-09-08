import Banner from "../../../components/public_web/home/banner";
import { Feature } from "../../../components/public_web/home/feature";
import HomeFAQ from "../../../components/public_web/home/HomeFAQ";
import HomeOverview from "../../../components/public_web/home/homeOverview";
import NewArrival from "../../../components/public_web/home/newArrival";
import { usePageContent } from "../../../hooks/usePageContent";

export function Home() {
  const { getSection } = usePageContent("home");
  const hero = getSection("hero", {
    heading: "Cleaner, smarter flows.",
    body: "Smart Bin connects every collection point with live monitoring, predictive insights, and efficient service planning for modern cities.",
  });
  const overview = getSection("overview", {
    heading: "A connected ecosystem for cleaner, smarter communities",
    body: "SmartBin brings together live sensor data, intelligent alerts, and actionable reporting so cities and teams can manage waste with confidence.",
  });

  return (
    <div>
      <Banner heading={hero.heading} body={hero.body} />
      <HomeOverview heading={overview.heading} body={overview.body} />
      <NewArrival />
      <Feature />
      <HomeFAQ />
    </div>
  );
}
