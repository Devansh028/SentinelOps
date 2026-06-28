const Incident = require("../models/Incident");
const EscalationHistory = require("../models/EscalationHistory");
const EscalationPolicy = require("../models/EscalationPolicy");
const User = require("../models/User");
const Team = require("../models/Team");

/**
 * Parses query parameter dates and formats them into a MongoDB match filter.
 * Default dateField is 'createdAt'.
 */
const parseDateFilters = (query, dateField = "createdAt") => {
    const { startDate, endDate } = query;
    const filter = {};
    if (startDate || endDate) {
        filter[dateField] = {};
        if (startDate) {
            filter[dateField].$gte = new Date(startDate);
        }
        if (endDate) {
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);
            filter[dateField].$lte = end;
        }
    }
    return filter;
};

/**
 * Fetch executive dashboard data
 */
const getDashboardData = async (query) => {
    const dateFilter = parseDateFilters(query, "createdAt");
    const baseFilter = { isActive: true, ...dateFilter };

    // Parallelize simple counts
    const [
        totalIncidents,
        openIncidents,
        resolvedIncidents,
        criticalIncidents
    ] = await Promise.all([
        Incident.countDocuments(baseFilter),
        Incident.countDocuments({ ...baseFilter, status: { $in: ["Triggered", "Acknowledged", "Investigating"] } }),
        Incident.countDocuments({ ...baseFilter, status: "Resolved" }),
        Incident.countDocuments({ ...baseFilter, severity: "P1" })
    ]);

    // Aggregate MTTA (in seconds)
    const mttaResult = await Incident.aggregate([
        {
            $match: {
                ...baseFilter,
                acknowledgedAt: { $ne: null }
            }
        },
        {
            $group: {
                _id: null,
                avgMtta: { $avg: { $subtract: ["$acknowledgedAt", "$createdAt"] } }
            }
        }
    ]);
    const mtta = mttaResult.length > 0 ? Math.round(mttaResult[0].avgMtta / 1000) : 0;

    // Aggregate MTTR (in seconds)
    const mttrResult = await Incident.aggregate([
        {
            $match: {
                ...baseFilter,
                resolvedAt: { $ne: null }
            }
        },
        {
            $group: {
                _id: null,
                avgMttr: { $avg: { $subtract: ["$resolvedAt", "$createdAt"] } }
            }
        }
    ]);
    const mttr = mttrResult.length > 0 ? Math.round(mttrResult[0].avgMttr / 1000) : 0;

    // Aggregate active escalations (open incidents that have at least one escalation history record)
    const activeEscResult = await Incident.aggregate([
        {
            $match: {
                ...baseFilter,
                status: { $in: ["Triggered", "Acknowledged", "Investigating"] }
            }
        },
        {
            $lookup: {
                from: "escalationhistories",
                localField: "_id",
                foreignField: "incident",
                as: "escalations"
            }
        },
        {
            $match: {
                "escalations.0": { $exists: true }
            }
        },
        {
            $count: "count"
        }
    ]);
    const activeEscalations = activeEscResult.length > 0 ? activeEscResult[0].count : 0;

    // Aggregate Severity Distribution
    const severityResult = await Incident.aggregate([
        { $match: baseFilter },
        { $group: { _id: "$severity", count: { $sum: 1 } } }
    ]);
    const incidentsBySeverity = { P1: 0, P2: 0, P3: 0, P4: 0 };
    severityResult.forEach(item => {
        if (item._id in incidentsBySeverity) {
            incidentsBySeverity[item._id] = item.count;
        }
    });

    // Aggregate Status Distribution
    const statusResult = await Incident.aggregate([
        { $match: baseFilter },
        { $group: { _id: "$status", count: { $sum: 1 } } }
    ]);
    const incidentsByStatus = { Triggered: 0, Acknowledged: 0, Investigating: 0, Resolved: 0, Closed: 0 };
    statusResult.forEach(item => {
        if (item._id in incidentsByStatus) {
            incidentsByStatus[item._id] = item.count;
        }
    });

    // Aggregate Monthly Trend (for the selected filters)
    const monthlyTrend = await Incident.aggregate([
        { $match: baseFilter },
        {
            $group: {
                _id: {
                    year: { $year: "$createdAt" },
                    month: { $month: "$createdAt" }
                },
                incidentCount: { $sum: 1 },
                resolvedCount: { $sum: { $cond: [{ $gt: ["$resolvedAt", null] }, 1, 0] } }
            }
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
        {
            $project: {
                _id: 0,
                date: {
                    $concat: [
                        { $toString: "$_id.year" },
                        "-",
                        {
                            $cond: {
                                if: { $lt: ["$_id.month", 10] },
                                then: { $concat: ["0", { $toString: "$_id.month" }] },
                                else: { $toString: "$_id.month" }
                            }
                        }
                    ]
                },
                incidentCount: 1,
                resolvedCount: 1
            }
        }
    ]);

    return {
        totalIncidents,
        openIncidents,
        resolvedIncidents,
        criticalIncidents,
        mtta,
        mttr,
        activeEscalations,
        incidentsBySeverity,
        incidentsByStatus,
        monthlyTrend
    };
};

/**
 * Fetch team performance statistics
 */
const getTeamAnalytics = async (query) => {
    const dateFilter = parseDateFilters(query, "createdAt");
    const baseFilter = { isActive: true, ...dateFilter };

    const teamStats = await Incident.aggregate([
        { $match: baseFilter },
        {
            $group: {
                _id: "$team",
                incidentsHandled: { $sum: 1 },
                totalResolutionTime: {
                    $sum: {
                        $cond: [{ $gt: ["$resolvedAt", null] }, { $subtract: ["$resolvedAt", "$createdAt"] }, 0]
                    }
                },
                resolvedCount: {
                    $sum: { $cond: [{ $gt: ["$resolvedAt", null] }, 1, 0] }
                },
                totalAcknowledgementTime: {
                    $sum: {
                        $cond: [{ $gt: ["$acknowledgedAt", null] }, { $subtract: ["$acknowledgedAt", "$createdAt"] }, 0]
                    }
                },
                acknowledgedCount: {
                    $sum: { $cond: [{ $gt: ["$acknowledgedAt", null] }, 1, 0] }
                }
            }
        },
        {
            // Join Team schema to obtain name
            $lookup: {
                from: "teams",
                localField: "_id",
                foreignField: "_id",
                as: "teamDetails"
            }
        },
        { $unwind: { path: "$teamDetails", preserveNullAndEmptyArrays: true } },
        {
            // Join EscalationHistory matching incident team
            $lookup: {
                from: "escalationhistories",
                let: { teamId: "$_id" },
                pipeline: [
                    {
                        $lookup: {
                            from: "incidents",
                            localField: "incident",
                            foreignField: "_id",
                            as: "incidentDetails"
                        }
                    },
                    { $unwind: "$incidentDetails" },
                    {
                        $match: {
                            $expr: { $eq: ["$incidentDetails.team", "$$teamId"] }
                        }
                    }
                ],
                as: "escalations"
            }
        },
        {
            $project: {
                _id: 0,
                team: {
                    _id: "$_id",
                    name: { $ifNull: ["$teamDetails.name", "Unknown Team"] }
                },
                incidentsHandled: 1,
                avgResolutionTime: {
                    $cond: [
                        { $gt: ["$resolvedCount", 0] },
                        { $round: { $divide: [{ $divide: ["$totalResolutionTime", "$resolvedCount"] }, 1000] } },
                        0
                    ]
                },
                avgAcknowledgementTime: {
                    $cond: [
                        { $gt: ["$acknowledgedCount", 0] },
                        { $round: { $divide: [{ $divide: ["$totalAcknowledgementTime", "$acknowledgedCount"] }, 1000] } },
                        0
                    ]
                },
                escalationsReceived: { $size: "$escalations" }
            }
        }
    ]);

    return teamStats;
};

/**
 * Fetch dynamic incident volume and resolution trends
 */
const getTrends = async (interval = "monthly", query) => {
    const dateFilter = parseDateFilters(query, "createdAt");
    const baseFilter = { isActive: true, ...dateFilter };

    let groupExpression = {};
    let formatProject = {};

    switch (interval) {
        case "daily":
            groupExpression = {
                year: { $year: "$createdAt" },
                month: { $month: "$createdAt" },
                day: { $dayOfMonth: "$createdAt" }
            };
            formatProject = {
                $concat: [
                    { $toString: "$_id.year" },
                    "-",
                    { $cond: [{ $lt: ["$_id.month", 10] }, { $concat: ["0", { $toString: "$_id.month" }] }, { $toString: "$_id.month" }] },
                    "-",
                    { $cond: [{ $lt: ["$_id.day", 10] }, { $concat: ["0", { $toString: "$_id.day" }] }, { $toString: "$_id.day" }] }
                ]
            };
            break;
        case "weekly":
            // Weekly representation e.g. "2026-W22"
            groupExpression = {
                year: { $year: "$createdAt" },
                week: { $week: "$createdAt" }
            };
            formatProject = {
                $concat: [
                    { $toString: "$_id.year" },
                    "-W",
                    { $cond: [{ $lt: ["$_id.week", 10] }, { $concat: ["0", { $toString: "$_id.week" }] }, { $toString: "$_id.week" }] }
                ]
            };
            break;
        case "yearly":
            groupExpression = {
                year: { $year: "$createdAt" }
            };
            formatProject = { $toString: "$_id.year" };
            break;
        case "monthly":
        default:
            groupExpression = {
                year: { $year: "$createdAt" },
                month: { $month: "$createdAt" }
            };
            formatProject = {
                $concat: [
                    { $toString: "$_id.year" },
                    "-",
                    { $cond: [{ $lt: ["$_id.month", 10] }, { $concat: ["0", { $toString: "$_id.month" }] }, { $toString: "$_id.month" }] }
                ]
            };
            break;
    }

    const sortFields = {};
    sortFields["_id.year"] = 1;
    if (groupExpression.month) sortFields["_id.month"] = 1;
    if (groupExpression.week) sortFields["_id.week"] = 1;
    if (groupExpression.day) sortFields["_id.day"] = 1;

    const trends = await Incident.aggregate([
        { $match: baseFilter },
        {
            $group: {
                _id: groupExpression,
                incidentCount: { $sum: 1 },
                resolvedCount: { $sum: { $cond: [{ $gt: ["$resolvedAt", null] }, 1, 0] } }
            }
        },
        { $sort: sortFields },
        {
            $project: {
                _id: 0,
                date: formatProject,
                incidentCount: 1,
                resolvedCount: 1
            }
        }
    ]);

    return trends;
};

/**
 * Fetch escalation analytics
 */
const getEscalationAnalytics = async (query) => {
    const dateFilter = parseDateFilters(query, "timestamp");
    const baseFilter = { ...dateFilter };

    const totalEscalations = await EscalationHistory.countDocuments(baseFilter);

    // Aggregate average escalation level reached
    const avgLevelResult = await EscalationHistory.aggregate([
        { $match: baseFilter },
        { $group: { _id: null, avgLevel: { $avg: "$level" } } }
    ]);
    const averageEscalationLevel = avgLevelResult.length > 0 ? parseFloat(avgLevelResult[0].avgLevel.toFixed(1)) : 0;

    // Escalations by level breakdown
    const levelResult = await EscalationHistory.aggregate([
        { $match: baseFilter },
        { $group: { _id: "$level", count: { $sum: 1 } } }
    ]);
    const escalationsByLevel = {};
    levelResult.forEach(item => {
        escalationsByLevel[item._id.toString()] = item.count;
    });

    // Escalations by team breakdown
    const teamResult = await EscalationHistory.aggregate([
        { $match: baseFilter },
        {
            $lookup: {
                from: "incidents",
                localField: "incident",
                foreignField: "_id",
                as: "incidentDetails"
            }
        },
        { $unwind: "$incidentDetails" },
        {
            $group: {
                _id: "$incidentDetails.team",
                count: { $sum: 1 }
            }
        },
        {
            $lookup: {
                from: "teams",
                localField: "_id",
                foreignField: "_id",
                as: "teamDetails"
            }
        },
        { $unwind: { path: "$teamDetails", preserveNullAndEmptyArrays: true } },
        {
            $project: {
                _id: 0,
                teamId: "$_id",
                teamName: { $ifNull: ["$teamDetails.name", "Unknown Team"] },
                count: 1
            }
        }
    ]);

    return {
        totalEscalations,
        averageEscalationLevel,
        escalationsByLevel,
        escalationsByTeam: teamResult
    };
};

/**
 * Fetch individual user performance metrics
 */
const getUserPerformance = async (query) => {
    const dateFilter = parseDateFilters(query, "createdAt");
    const baseFilter = { isActive: true, ...dateFilter, assignedTo: { $ne: null } };

    const userStats = await Incident.aggregate([
        { $match: baseFilter },
        {
            $group: {
                _id: "$assignedTo",
                assignedIncidents: { $sum: 1 },
                resolvedIncidents: {
                    $sum: { $cond: [{ $gt: ["$resolvedAt", null] }, 1, 0] }
                },
                totalResolutionTime: {
                    $sum: {
                        $cond: [{ $gt: ["$resolvedAt", null] }, { $subtract: ["$resolvedAt", "$createdAt"] }, 0]
                    }
                }
            }
        },
        {
            $lookup: {
                from: "users",
                localField: "_id",
                foreignField: "_id",
                as: "userDetails"
            }
        },
        { $unwind: { path: "$userDetails", preserveNullAndEmptyArrays: true } },
        {
            $project: {
                _id: 0,
                user: {
                    _id: "$_id",
                    name: { $ifNull: ["$userDetails.name", "Deactivated User"] },
                    email: { $ifNull: ["$userDetails.email", "N/A"] }
                },
                assignedIncidents: 1,
                resolvedIncidents: 1,
                avgResolutionTime: {
                    $cond: [
                        { $gt: ["$resolvedIncidents", 0] },
                        { $round: { $divide: [{ $divide: ["$totalResolutionTime", "$resolvedIncidents"] }, 1000] } },
                        0
                    ]
                }
            }
        }
    ]);

    return userStats;
};

module.exports = {
    getDashboardData,
    getTeamAnalytics,
    getTrends,
    getEscalationAnalytics,
    getUserPerformance
};
