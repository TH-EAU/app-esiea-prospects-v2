import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import tsconfigPaths from "vite-tsconfig-paths";
// const base = '/dist/'

const isE2E =  process.env.E2E === "true";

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
    base: "/app/",

    plugins: [
        react(),
        tsconfigPaths(),
        VitePWA({
            base: "/app/",
            scope: "/app/",
            registerType: "autoUpdate",
            strategies: "generateSW",
             disable: isE2E,
            manifest: {
                name: "ESIEA Prospects",
                short_name: "esiea-prospects",
                start_url: "/app/",
                scope: "/app/",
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
            includeAssets: ["favicon.ico"],
            workbox: {
                importScripts: [
                    //"sw-reset-cache.js",
                ],
                globDirectory:"dist",
                globPatterns: ['**/*.{js,css,html,ico,png,svg,webmanifest}'],
                clientsClaim: true,
                skipWaiting: true,
                navigateFallback: "/app/index.html",
                navigateFallbackDenylist: [/^\/lock/, /^\/unlock/, /^\/api\//, /^\/app\/sw.*\.js$/],
                runtimeCaching: [
                    {
                        urlPattern: /\/app\/.*\.(js|css|woff2?|png|svg|webmanifest)/,
                        handler: "CacheFirst",
                        options: {
                            cacheName: "static-assets",
                            expiration: {
                                maxEntries: 50,
                                maxAgeSeconds: 86400 * 7,
                            },
                        },
                    },
                    {
                        urlPattern: /\/app\/index\.html$/,
                        handler: "NetworkFirst",
                        options: {
                            cacheName: "html-cache",
                            expiration: {
                                maxEntries: 1,
                                maxAgeSeconds: 86400,
                            },
                        },
                    },
                ],
            },
            devOptions: {
                enabled: true,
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
