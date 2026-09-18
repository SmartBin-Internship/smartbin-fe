import Footer from "../../layouts/footer";
import Navbar from "../../layouts/navbar";

export function Products(){
    return (
        <div className="min-h-screen bg-slate-100">
            <Navbar />
            <main className="mx-auto max-w-7xl px-6 py-12">
                Products Page
            </main>
                <Footer />
        </div>
    )
}