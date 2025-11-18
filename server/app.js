import "dotenv/config";
import createError from "http-errors";
import express from "express";
import nunjucks from "nunjucks";
import path from "path";
import logger from "morgan";
import cors from "cors";
import indexRouter from "./routes/index.js";
import apiRouter from "./routes/api.js";
import { fileURLToPath } from "url";
import nocache from "nocache";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

nunjucks.configure("views", {
    autoescape: true,
    express: app,
});

// view engine setup
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "html");

app.use(logger("dev")); //only in dev
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cors({ origin: "*" })); //FIXME : check allowed url ?
app.set("etag", false);
app.use(nocache());
app.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
});
app.use(express.static(path.join(__dirname, "public")));

app.use("/", indexRouter);
//ALL THIS SERVER FOR THIS 🤬 CORS CONFIG OBJECT
app.use("/api", cors({ origin: "*" }), apiRouter);

if (process.env.NODE_ENV === "development") {
    import("express-list-endpoints").then((module) => {
        const expressListEndpoints=module.default;
        //console.log(expressListEndpoints(app));
    });
}

// catch 404 and forward to error handler
app.use(function (req, res, next) {
    next(createError(404));
});

// error handler
app.use(function (err, req, res) {
    // set locals, only providing error in development
    res.locals.message = err.message;

    console.error(err);
    res.locals.error = req.app.get("env") === "development" ? err : {};

    // render the error page
    res.status(err.status || 500);
    res.render("error.njk");
});

export default app;
