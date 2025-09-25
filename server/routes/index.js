import "dotenv/config";
import express from "express";

const router = express.Router();

let accessGrantedUntil = 0;
const TIMEOUT_MIN = parseInt(process.env.SESSION_TIMEOUT_MIN || "60", 10);
const PASSWORD = process.env.ACTIVATION_PASSWORD;

function checkAccess() {
    return Date.now() < accessGrantedUntil;
}

router.get("/unlock", (req, res) => {
    res.render("unlock.njk");
});

router.post("/unlock", (req, res) => {
    const { password } = req.body;
    if (password === PASSWORD) {
        accessGrantedUntil = Date.now() + TIMEOUT_MIN * 60 * 1000;
        return res.redirect("/");
        //res.render('unlock.njk', { success: true });
    } else {
        res.render("unlock.njk", { error: "Mot de passe incorrect" });
    }
});

router.get("/", (req, res) => {
    if (checkAccess()) {
        if (process.env.NODE_ENV === "development") {
            return res.redirect("http://localhost:5173"); //FIXME : magic number
        } else {
            console.log("unlocking serving index");
            return res.sendFile("index.html", {
                root: "dist",
                headers: {
                    "Cache-Control": "no-cache",
                },
            });
        }
    } else {
        console.log("denied");
        return res.redirect("/unlock");
    }
});

router.get("/index.html", (req, res) => {
    if (checkAccess()) {
        if (process.env.NODE_ENV === "development") {
            return res.redirect("http://localhost:5173"); //FIXME : magic number
        } else {
            console.log("unlocking serving index");
            return res.sendFile("index.html", {
                root: "dist",
                headers: {
                    "Cache-Control": "no-cache",
                },
            });
        }
    } else {
        console.log("denied");
        return res.redirect("/unlock");
    }
});

export default router;
