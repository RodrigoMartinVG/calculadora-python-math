import { defineConfig, devices } from '@playwright/test';

// Las pruebas usan la web ya construida y en la misma ruta que GitHub Pages.
const RUTA = '/calculadora-python-math';
const enGitHub = !!process.env.CI;

export default defineConfig({
	testDir: 'e2e',
	fullyParallel: true,
	forbidOnly: enGitHub,
	retries: enGitHub ? 1 : 0,
	workers: enGitHub ? undefined : 3,
	timeout: 60_000,
	expect: { timeout: 25_000 }, // la primera vez hay que descargar Python
	// En GitHub, también la lista: si se acaba el tiempo, es lo único que dice por dónde iba.
	reporter: enGitHub ? [['github'], ['list'], ['html', { open: 'never' }]] : 'list',
	use: { baseURL: `http://localhost:4173${RUTA}/`, trace: 'retain-on-failure' },
	webServer: {
		command: 'npm run build && npm run preview',
		url: `http://localhost:4173${RUTA}`,
		env: { BASE_PATH: RUTA },
		reuseExistingServer: false
	},
	// En tu Mac se usa el Chrome instalado; en GitHub, además, el motor de Safari.
	projects: enGitHub
		? [
				{ name: 'chromium', use: devices['Desktop Chrome'] },
				{ name: 'webkit', use: devices['Desktop Safari'] },
				{ name: 'telefono', use: devices['iPhone 15'], grep: /@telefono/ }
			]
		: [{ name: 'chrome', use: { ...devices['Desktop Chrome'], channel: 'chrome' } }]
});
