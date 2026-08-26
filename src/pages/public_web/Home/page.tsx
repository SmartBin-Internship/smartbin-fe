import Banner from "../../../components/public_web/home/banner";
import { Feature } from "../../../components/public_web/home/feature";
import HomeFAQ from "../../../components/public_web/home/HomeFAQ";
import HomeOverview from "../../../components/public_web/home/homeOverview";
import NewArrival from "../../../components/public_web/home/newArrival";

export function Home() {
  return (
    <div>
      <Banner />
      <HomeOverview />
      <NewArrival />
      <Feature />
      <HomeFAQ />
    </div>
  );
}
