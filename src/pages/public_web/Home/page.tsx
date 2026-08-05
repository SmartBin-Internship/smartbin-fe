import Banner from "../../../components/banner";
import { Feature } from "../../../components/feature";
import HomeOverview from "../../../components/homeOverview";
import NewArrival from "../../../components/newArrival";
import { PublicLayout } from "../../../layouts/public_web/PublicLayout";

export function Home(){
    return (
        <PublicLayout>
            <Banner />
            <HomeOverview />
            <NewArrival />
            <Feature />
        </PublicLayout>
    )
}
