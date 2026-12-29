import AnnouncementBar from '@/components/layout/AnnouncementBar';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Hero from '@/components/home/Hero';
import Categories from '@/components/home/Categories';
import FeaturedProducts from '@/components/home/FeaturedProducts';
import TerraKnotsDifference from '@/components/home/TerraKnotsDifference';
import Craftsmanship from '@/components/home/Craftsmanship';
import Testimonials from '@/components/home/Testimonials';
import NewsletterCTA from '@/components/home/NewsletterCTA';

export const metadata = {
    title: 'TerraKnots — Handcrafted Crochet, Resin & Clay',
    description:
        'Minimal, handcrafted crochet, resin, and clay pieces made in small batches in India. Free shipping above ₹499.',
    openGraph: {
        title: 'TerraKnots — Handcrafted with Care',
        description: 'Small-batch handmade gifts and accessories from TerraKnots.',
        images: [{ url: '/images/logo.png' }],
    },
};

export default function Home() {
    return (
        <>
            <AnnouncementBar />
            <Navbar />
            <main className="bg-background">
                <Hero />
                <Categories />
                <FeaturedProducts />
                <TerraKnotsDifference />
                <Craftsmanship />
                <Testimonials />
                <NewsletterCTA />
            </main>
            <Footer />
        </>
    );
}
