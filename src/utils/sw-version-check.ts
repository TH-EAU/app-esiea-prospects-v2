let currentVersion: string | null = null;

export async function checkAppVersion(appVersion:string): Promise<boolean> {
    try {
        const res = await fetch("/version", { cache: "no-store" });
        const data = await res.json();
        const newVersion = data.version;
        if (!currentVersion) {
            currentVersion = appVersion;
        }
        return newVersion !== currentVersion;
    } catch (e) {
        console.warn("Version check failed", e);
        return false;
    }
}
