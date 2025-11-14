import "dotenv/config";
const router = express.Router();
import express from "express";
import axios from "axios";
import { v5 } from "uuid";

// Config
const HUBSPOT_BASE_URL = process.env.HUBSPOT_BASE_URL || "http://localhost:4000";
const HUBSPOT_TOKEN = process.env.HUBSPOT_ACCESS_TOKEN;
const UUID_NAMESPACE = process.env.UUID_NAMESPACE;

function hash(value) {
    return v5(value, UUID_NAMESPACE);
}

function getAuthHeaders() {
    return {
        Authorization: `Bearer ${HUBSPOT_TOKEN}`,
        "Content-Type": "application/json",
    };
}

// GET /marketing/v3/marketing-events
router.get(`/${hash("marketing/v3/marketing-events")}`, async (req, res) => {
    try {
        const response = await axios.get(`${HUBSPOT_BASE_URL}/marketing/v3/marketing-events`, {
            headers: getAuthHeaders(),
            params: req.query,
        });
        res.status(response.status).json(response.data);
    } catch (err) {
        console.error(err);
        res.status(err.response?.status).json({
            error: err.message,
            details: err.response?.data,
        });
    }
});

// POST /crm/v3/objects/contacts
router.post(`/${hash("crm/v3/objects/contacts")}`, async (req, res) => {
    try {
        const response = await axios.post(`${HUBSPOT_BASE_URL}/crm/v3/objects/contacts`, req.body, {
            headers: getAuthHeaders(),
        });
        res.status(response.status).json(response.data);
    } catch (err) {
        console.log(err);

        res.status(err.response?.status).json({
            error: err.message,
            details: err.response?.data,
        });
    }
});

// POST /crm/v3/objects/contacts/batch/upsert
router.post(`/${hash("crm/v3/objects/contacts/batch/upsert")}`, async (req, res) => {
    try {
        const response = await axios.post(
            `${HUBSPOT_BASE_URL}/crm/v3/objects/contacts/batch/upsert`,
            req.body,
            {
                headers: getAuthHeaders(),
            },
        );

        res.status(response.status).json(response.data);
    } catch (err) {
        console.log(err);
        res.status(err.response?.status).json({
            error: err.message,
            details: err.response?.data,
        });
    }
});

// POST /marketing/v3/marketing-events/:objectId/attendance/:subscribeState/email-create
router.post(
    `/${hash("marketing/v3/marketing-events/")}:objectId/attendance/:subscribeState/email-create`,
    async (req, res) => {
        try {
            const { objectId, subscribeState } = req.params;
            const url = `${HUBSPOT_BASE_URL}/marketing/v3/marketing-events/${objectId}/attendance/${subscribeState}/email-create`;
            const response = await axios.post(url, req.body, {
                headers: getAuthHeaders(),
            });

            res.status(response.status).json(response.data);
        } catch (err) {
            console.log(err);

            res.status(err.response?.status).json({
                error: err.message,
                details: err.response?.data,
            });
        }
    },
);

router.get("/",(req,res)=>{
    res.send("API Online");
})

export default router;
