import type { Config } from 'tailwindcss';
const config: Config = { content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'], theme: { extend: { colors: { ink: '#070b12', panel: '#0c1420', cyan: '#5de4ff', mint: '#91ffd0' }, fontFamily: { sans: ['var(--font-inter)', 'sans-serif'], mono: ['var(--font-mono)', 'monospace'] }, boxShadow: { glow: '0 0 35px rgba(93,228,255,.11)' } } }, plugins: [] };
export default config;
