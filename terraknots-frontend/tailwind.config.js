/** @type {import('tailwindcss').Config} */
const appleSans = [
    '-apple-system',
    'BlinkMacSystemFont',
    '"SF Pro Display"',
    '"SF Pro Text"',
    'var(--font-inter)',
    '"Helvetica Neue"',
    'system-ui',
    'sans-serif',
];

module.exports = {
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                primary: "#8C7254",
                secondary: "#5C4936",
                accent: "#7D8F78",
                terracotta: "#B87D56",
                background: "#FBFBFB",
                cream: "#FFFFFF",
                'off-white': "#F5F5F7",
                'light-gray': "#E8E8ED",
                dark: "#1D1D1F",
                light: "#6E6E73",
                'warm-tan': "#C4A882",
                'earthy-brown': "#8B7355",
                'sage-green': "#7D8F78",
                'warm-cream': "#F5F5F7",
                'deep-brown': "#3A2D22",
                'soft-peach': "#F5ECE6",
                'dusty-rose': "#C99A9A",
                olive: "#6C7D67",
                clay: "#B9A18B",
                success: "#2E7D32",
                error: "#D32F2F",
                warning: "#B87D56",
                info: "#0066CC",
            },
            fontFamily: {
                sans: appleSans,
                heading: appleSans,
                body: appleSans,
                accent: appleSans,
            },
            fontSize: {
                'display': ['56px', { lineHeight: '1.08', letterSpacing: '-0.03em' }],
                'hero': ['48px', { lineHeight: '1.1', letterSpacing: '-0.028em' }],
                'h1': ['40px', { lineHeight: '1.15', letterSpacing: '-0.025em' }],
                'h2': ['32px', { lineHeight: '1.2', letterSpacing: '-0.02em' }],
                'h3': ['24px', { lineHeight: '1.3', letterSpacing: '-0.015em' }],
                'h4': ['19px', { lineHeight: '1.35', letterSpacing: '-0.01em' }],
            },
            boxShadow: {
                'card': '0 1px 3px rgba(0, 0, 0, 0.04), 0 4px 16px rgba(0, 0, 0, 0.03)',
                'card-hover': '0 8px 28px rgba(0, 0, 0, 0.08)',
                'button': '0 2px 8px rgba(29, 29, 31, 0.12)',
                'button-hover': '0 6px 18px rgba(29, 29, 31, 0.18)',
                'navbar': '0 1px 0 rgba(0, 0, 0, 0.06)',
                'glass': '0 8px 30px rgba(0, 0, 0, 0.06)',
                'warm': '0 16px 40px rgba(0, 0, 0, 0.08)',
                'inner-warm': 'inset 0 1px 2px rgba(0, 0, 0, 0.06)',
            },
            animation: {
                'shimmer': 'shimmer 1.8s linear infinite',
                'fade-in': 'fade-in 0.3s ease-out forwards',
                'slide-up': 'slide-up 0.35s ease-out forwards',
            },
            keyframes: {
                shimmer: {
                    '0%': { backgroundPosition: '-200% 0' },
                    '100%': { backgroundPosition: '200% 0' },
                },
                'fade-in': {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                'slide-up': {
                    '0%': { opacity: '0', transform: 'translateY(12px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
            },
        },
    },
    plugins: [],
};
