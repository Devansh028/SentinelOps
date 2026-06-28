const Incident = require("../models/Incident");
const IncomingAlert = require("../models/IncomingAlert");
const Team = require("../models/Team");
const User = require("../models/User");
const Runbook = require("../models/Runbook");
const Service = require("../models/Service");
const MonitoringSource = require("../models/MonitoringSource");
const Postmortem = require("../models/Postmortem");

/**
 * Global search across multiple collections
 * GET /api/search?q=query
 */
const searchAll = async (req, res, next) => {
    try {
        const { q = "" } = req.query;
        if (!q.trim()) {
            return res.status(200).json({
                success: true,
                data: {
                    incidents: [],
                    alerts: [],
                    teams: [],
                    users: [],
                    runbooks: [],
                    services: [],
                    integrations: [],
                    postmortems: []
                }
            });
        }

        const regex = { $regex: q, $options: "i" };

        const [
            incidents,
            alerts,
            teams,
            users,
            runbooks,
            services,
            integrations,
            postmortems
        ] = await Promise.all([
            Incident.find({
                $or: [{ title: regex }, { description: regex }]
            }).limit(5).select("title description severity status"),
            
            IncomingAlert.find({
                $or: [{ title: regex }, { message: regex }]
            }).limit(5).select("title message severity provider"),
            
            Team.find({
                $or: [{ name: regex }, { description: regex }]
            }).limit(5).select("name description"),
            
            User.find({
                $or: [{ name: regex }, { email: regex }]
            }).limit(5).select("name email role"),
            
            Runbook.find({
                $or: [{ name: regex }, { description: regex }]
            }).limit(5).select("name description"),
            
            Service.find({
                $or: [{ name: regex }, { description: regex }]
            }).limit(5).select("name description status"),
            
            MonitoringSource.find({
                name: regex
            }).limit(5).select("name provider isActive"),
            
            Postmortem.find({
                $or: [{ title: regex }, { summary: regex }]
            }).limit(5).select("title summary status")
        ]);

        return res.status(200).json({
            success: true,
            data: {
                incidents,
                alerts,
                teams,
                users,
                runbooks,
                services,
                integrations,
                postmortems
            }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    searchAll
};
