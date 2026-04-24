import {
	defineConfig
} from "vite";
import uni from "@dcloudio/vite-plugin-uni";

// eslint-disable-next-line no-control-regex
const INVALID_CHAR_REGEX = /[\u0000-\u001F"#$&*+,:;<=>?[\]^`{|}\u007F]/g;
const DRIVE_LETTER_REGEX = /^[a-z]:/i;

// https://vitejs.dev/config/
export default defineConfig({
	plugins: [uni()],
	resolve: {
		alias: {
			
		},
	},

	server: {
		hmr: true,
	},
	build: {
		assetsInlineLimit: 5120,
		cssCodeSplit: false,
		minify: 'terser',
		terserOptions: {
			compress: {
				drop_console: true,
				drop_debugger: true,
			}
		},
		rollupOptions: {
			output: {
				sanitizeFileName(name) {
					const match = DRIVE_LETTER_REGEX.exec(name);
					const driveLetter = match ? match[0] : "";
					return (
						driveLetter +
						name.slice(driveLetter.length).replace(INVALID_CHAR_REGEX, "")
					);
				},
			},
		},
	},
});