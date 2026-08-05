import Banner from "../../../components/banner";
import { Feature } from "../../../components/feature";
import HomeOverview from "../../../components/homeOverview";
import NewArrival from "../../../components/newArrival";

export function Home(){
    return (
        <div>
            <Banner />
            <HomeOverview />
            <NewArrival />
            <Feature />
        </div>
    )
}
