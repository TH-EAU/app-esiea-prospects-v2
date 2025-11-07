import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import tsconfigPaths from "vite-tsconfig-paths";
// const base = '/dist/'

function forbidTestImports(): Plugin {
    // marche Windows/Linux
    const re = /[\\/]src[\\/](tests|__tests__)[\\/]/;
    return {
        name: "forbid-test-imports",
        enforce: "pre",
        apply: "build", // seulement pendant vite build
        transform(_code, id) {
            if (re.test(id)) {
                this.error(`Forbidden: ${id} vient de src/test — non autorisé en build.`);
            }
            return null;
        },
    };
}

export default defineConfig({
    plugins: [
        react(),
        tsconfigPaths(),
        VitePWA({
            registerType: "autoUpdate",
            manifest: {
                name: "ESIEA Prospects",
                short_name: "esiea-prospects",
                start_url: "/",
                display: "standalone",
                background_color: "#101E42",
                theme_color: "#0ea5e9",
                icons: [
                    {
                        src: "images/android-launchericon-192-192.png",
                        sizes: "192x192",
                        type: "image/png",
                    },
                    {
                        src: "images/android-launchericon-512-512.png",
                        sizes: "512x512",
                        type: "image/png",
                    },
                ],
            },
            workbox: {
                globPatterns: ["**/*.{js,css,html,ico,png,svg}"],
                navigateFallbackDenylist: [/^\/index\.html/],
                runtimeCaching: [
                    {
                        urlPattern: ({ request }) => request.mode === "navigate",
                        handler: "NetworkFirst",
                        options: {
                            cacheName: "html-nav",
                            networkTimeoutSeconds: 3, 
                        },
                    },
                ],
            },
        }),
        forbidTestImports(),
    ],
    css: {
        transformer: "lightningcss",
    },
    build: {
        minify: "esbuild",
        cssMinify: "lightningcss",
    },
});
