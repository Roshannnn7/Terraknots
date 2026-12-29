'use client';

const steps = [
    {
        number: '01',
        title: 'Designed',
        text: 'Sketched and color-matched in our studio before a single knot is tied.',
    },
    {
        number: '02',
        title: 'Sourced',
        text: 'Clean yarns, pigments, and findings chosen for durability and finish.',
    },
    {
        number: '03',
        title: 'Crafted',
        text: 'Made piece by piece by hand with careful quality checks throughout.',
    },
    {
        number: '04',
        title: 'Delivered',
        text: 'Dispatched reliably across India with email confirmation and order tracking.',
    },
];

export default function Craftsmanship() {
    return (
        <section className="section bg-background border-b border-black/[0.06]">
            <div className="container">
                <div className="max-w-xl mb-12">
                    <span className="section-label">Process</span>
                    <h2 className="section-title">From studio to doorstep.</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    {steps.map((step) => (
                        <div key={step.number} className="space-y-3 border-t border-black/10 pt-5">
                            <span className="text-xs font-semibold text-primary tracking-wider">
                                {step.number}
                            </span>
                            <h3 className="text-lg font-semibold text-dark">{step.title}</h3>
                            <p className="text-sm text-light leading-relaxed">{step.text}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
