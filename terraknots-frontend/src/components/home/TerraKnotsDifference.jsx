'use client';

const differences = [
    {
        number: '01',
        title: 'Crafted by hand',
        text: 'Every stitch, pour, and clay form is shaped manually in small runs—never mass-produced.',
    },
    {
        number: '02',
        title: 'Thoughtful materials',
        text: 'Selected yarns, UV-resistant resin, and lightweight polymer clay built for everyday use.',
    },
    {
        number: '03',
        title: 'One of a kind',
        text: 'Subtle natural variations ensure each piece you receive is genuinely unique.',
    },
    {
        number: '04',
        title: 'Carefully packed',
        text: 'Secure protective packaging with dispatch updates sent directly to your inbox.',
    },
];

export default function TerraKnotsDifference() {
    return (
        <section className="section bg-white border-b border-black/[0.06]">
            <div className="container">
                <div className="max-w-xl mb-12">
                    <span className="section-label">Standards</span>
                    <h2 className="section-title">Designed to be kept.</h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {differences.map((item) => (
                        <div
                            key={item.number}
                            className="p-6 rounded-2xl bg-off-white/70 border border-black/[0.06] space-y-3"
                        >
                            <span className="text-xs font-medium text-light">{item.number}</span>
                            <h3 className="text-base font-semibold text-dark">{item.title}</h3>
                            <p className="text-sm text-light leading-relaxed">{item.text}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
