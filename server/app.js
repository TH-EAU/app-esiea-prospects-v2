// Import logger FIRST to intercept all console.log calls
import { httpLogger, logStartup } from "./logger.js";

import "dotenv/config";
import createError from "http-errors";
import express from "express";
import nunjucks from "nunjucks";
import path from "path";

import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import nocache from "nocache";
import timeout from "connect-timeout";

import authCheck from "./middleware/authCheck.js";

import indexRouter from "./routes/index.js";
import apiRouter from "./routes/api.js";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set("trust proxy", "loopback");

nunjucks.configure(path.join(__dirname, "views"), {
  autoescape: true,
  express: app,
  watch: process.env.NODE_ENV === "development",
});

// view engine setup
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "html");

// Log application startup
logStartup();

// Use persistent file logger instead of dev logger
app.use(httpLogger);
// Use shorter timeout for tests (2s) to make tests faster
const timeoutDuration = process.env.NODE_ENV === 'test' ? '2s' : '3s';
app.use(timeout(timeoutDuration));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

//security middlewares
app.use(cors({ origin: "*" })); //FIXME : check allowed url ?
app.set("etag", false);
app.use(helmet());
const limiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  limit: 200, // Limit each IP to 200 requests per `window` (here, per 10 minutes).
  standardHeaders: "draft-8", // draft-6: `RateLimit-*` headers; draft-7 & draft-8: combined `RateLimit` header
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
  ipv6Subnet: 56, // Set to 60 or 64 to be less aggressive, or 52 or 48 to be more aggressive
});

app.use(limiter);
app.use(nocache());
app.use(authCheck);

function haltOnTimedout(req, res, next){
  if (!req.timedout) next();
  else res.status(504).end();
}
app.use(haltOnTimedout);

//serve static files
app.use(express.static(path.join(__dirname, "public")));

app.use("/", indexRouter);
//ALL THIS SERVER FOR THIS 🤬 CORS CONFIG OBJECT
app.use("/api", cors({ origin: "*" }), apiRouter);

if (process.env.NODE_ENV === "development") {
  import("express-list-endpoints").then((module) => {
    const expressListEndpoints = module.default;
    console.log(expressListEndpoints(app).map((e) => `${e.methods.join(",")} - ${e.path}`));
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
