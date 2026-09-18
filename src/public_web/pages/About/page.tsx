import Footer from "../../layouts/footer";
import Navbar from "../../layouts/navbar";

export function About(){
    return (
        <div className="min-h-screen bg-slate-100">
            <header>
                <Navbar />
            </header>
            <main className="mx-auto max-w-7xl px-6 py-12">
                About Page
            </main>
            <footer>
                <Footer />
            </footer>
        </div>
    )
}