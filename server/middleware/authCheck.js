export default function authCheck(req, res, next) {
  if (!process.env.HUBSPOT_ACCESS_TOKEN) {
    return res.status(401).render("denied.njk");
  }

  next();
}