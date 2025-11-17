import "dotenv/config";
import express from "express";

const router = express.Router();

let accessGrantedUntil = 0;
const PASSWORD = process.env.ACTIVATION_PASSWORD;

router.get("/", (req, res) => {
    res.redirect("/lock");
});
router.get("/lock", (req, res) => {
    res.render("unlock.njk", { version: process.env.APP_VERSION });
});

router.post("/unlock", (req, res) => {
    const { password } = req.body;
    if (password === PASSWORD) {
        console.log("unlocked");
        accessGrantedUntil = Date.now() + 30 * 1000; // 30 sec
        res.status(302);
        res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
        res.redirect("/app/index.html?r=" + Date.now());
    } else {
        res.render("unlock.njk", { error: "Mot de passe incorrect", version: process.env.APP_VERSION });
    }
});

const indexFn = function (req, res) {
    if (!(Date.now() < accessGrantedUntil)) {
        console.warn("[SECURITY] Tentative d'accès à index.html sans déverrouillage");
        return res.status(403).render("denied.njk");
    }
    if (process.env.NODE_ENV === "development") {
        return res.redirect("http://localhost:5173/app/");
    }

    // PROD : servir une seule fois puis verrouiller
    return res.sendFile("index.html", {
        root: "dist",
        headers: { "Cache-Control": "no-cache" },
    });
};

router.get("/app", indexFn);
router.get("/app/", indexFn);
router.get("/app/index.html", indexFn);

router.get("/version", (req, res) => {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
    res.json({ version: process.env.APP_VERSION });
});

export default router;
