import type { Config } from 'tailwindcss'

export default {
	content: ['./src/**/*.{js,ts,jsx,tsx}'],
	theme: {
		extend: {
			colors: {
				primary: '#000000',
				background: '#0B0F1A',
				secondary: '#FC8A06',
				white: '#FFFFFF',
				cartPrice: '#028643',
				policyBackground: '#03081F',
				littleGrey: '#898989',
			},
		},
	},
	plugins: [],
} satisfies Config
