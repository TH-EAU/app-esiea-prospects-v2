# Fast deploy procedure

2 files to get here

- file .env.production => [workdir]/.env.production
- file server.env.production => [workdir]/server/.env.production

You must define the .env field VITE_HUBSPOT_PROXY_BASE_URL

Use docker compose to build the image

``` bash
docker-compose up --build
docker-compose down -v 
```

2 images will be build inside :

- node (with port 3000 open inside)
- nginx (with port 8083 exposing the app)
- one shared volume for assets

When running the app should be redirect to a password page on [whateverdomain]/

The password is inside server/.env.production (ACTIVATION_PASSWORD) Once validated, it will redirect to the PWA.

The node proxy server exposes api endpoints on [whateverdomain]/api/[endpointUUID]. They will be forwarded to hubspot.

The endpoint UUID are generated on both client and proxy server during build sequence with a shared secret (UUID-NAMESPACE)

When redeploying shared volume must be destroyed before (the assets are fingerprinted between node endpoints and nginx static each build)
