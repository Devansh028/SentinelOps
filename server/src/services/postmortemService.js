const Postmortem = require("../models/Postmortem");
const Incident = require("../models/Incident");
const User = require("../models/User");
const notificationQueue = require("../queues/notificationQueue");
const emailQueue = require("../queues/emailQueue");

const TEMPLATES = {
    "Infrastructure Failure": {
        summary: "Physical or virtual infrastructure component failure.",
        rootCause: "Identify the hardware defect, network drop, VM crash, or host outage.",
        impact: "Downtime duration, instances affected, regions impacted.",
        lessonsLearned: "Improve high-availability redundancy, active replication, and multi-region failover."
    },
    "Database Failure": {
        summary: "Database query contention, CPU spikes, replication lag, or node failure.",
        rootCause: "Identify locking queries, database configuration bugs, or connection exhaustion.",
        impact: "Read/write failures, data latency spikes, transaction rollbacks.",
        lessonsLearned: "Implement read replicas, optimize indexes, tune pool parameters, and establish query rate limits."
    },
    "Deployment Failure": {
        summary: "Issues introduced during software delivery or schema migrations.",
        rootCause: "Unreviewed breaking code path, failing database migrations, or missing environment variables.",
        impact: "HTTP 500 errors, failed user interactions, degraded user experience.",
        lessonsLearned: "Enforce blue-green deployment strategies, automate rolling rollback validations, and sync configurations."
    },
    "Third-Party Outage": {
        summary: "Outage or latency spike on an external service dependency.",
        rootCause: "External service provider downtime.",
        impact: "Payment processing failures, email delays, or missing asset load.",
        lessonsLearned: "Implement circuit breaker patterns, offline fallbacks, and request queue retries."
    },
    "Security Incident": {
        summary: "Potential unauthorized system access or credential exposure.",
        rootCause: "Identify authentication bypass, server vulnerability, or leak of API keys.",
        impact: "Risk of data breach, audit logs manipulation, system locking.",
        lessonsLearned: "Enforce MFA, secure code scanning, limit IAM credentials scope, and perform quarterly penetration tests."
    },
    "Custom": {
        summary: "Specify incident overview.",
        rootCause: "Specify exact technical cause.",
        impact: "Specify operational and business impact.",
        lessonsLearned: "Specify learnings to prevent future occurrences."
    }
};

/**
 * Helper to check if a user is authorized to edit a postmortem.
 * Creator, contributors, Admins, and Managers are allowed.
 */
const verifyEditAccess = (postmortem, user) => {
    const isCreator = postmortem.createdBy.toString() === user._id.toString();
    const isContributor = postmortem.contributors.some(c => c.user && c.user.toString() === user._id.toString());
    const isAdminOrManager = ["Admin", "Manager"].includes(user.role);

    if (!isCreator && !isContributor && !isAdminOrManager) {
        const error = new Error("Forbidden: Only the creator, contributors, or a Manager/Admin can manage this postmortem");
        error.statusCode = 403;
        throw error;
    }
};

/**
 * Trigger dynamic dashboard socket update
 */
const broadcastDashboardUpdate = () => {
    try {
        const { getIO } = require("../sockets");
        const io = getIO();
        if (io) {
            io.emit("dashboard:update", {
                event: "POSTMORTEM_UPDATED",
                timestamp: new Date()
            });
        }
    } catch (err) {
        console.error("Dashboard socket broadcast failed:", err.message);
    }
};

/**
 * Create a new Postmortem report
 */
const createPostmortem = async (data, creatorId) => {
    const { incident, title, summary, rootCause, impact, lessonsLearned, template = "Custom" } = data;

    // Check if incident exists
    const targetIncident = await Incident.findOne({ _id: incident, isActive: true });
    if (!targetIncident) {
        const error = new Error("Incident not found or deactivated");
        error.statusCode = 404;
        throw error;
    }

    // Check if a postmortem already exists for this incident
    const existing = await Postmortem.findOne({ incident, isDeleted: false });
    if (existing) {
        const error = new Error("A postmortem report already exists for this incident");
        error.statusCode = 400;
        throw error;
    }

    // Resolve template defaults
    const tConfig = TEMPLATES[template] || TEMPLATES["Custom"];
    const mergedData = {
        incident,
        title,
        summary: summary || tConfig.summary,
        rootCause: rootCause || tConfig.rootCause,
        impact: impact || tConfig.impact,
        lessonsLearned: lessonsLearned || tConfig.lessonsLearned,
        status: "Draft",
        createdBy: creatorId,
        contributors: [{ user: creatorId }] // Creator is a contributor by default
    };

    const postmortem = new Postmortem(mergedData);
    const saved = await postmortem.save();

    broadcastDashboardUpdate();
    return saved;
};

/**
 * Retrieve paginated postmortems with search and filters
 */
const getPostmortems = async (query) => {
    let { search, status, startDate, endDate, page = 1, limit = 10 } = query;
    page = parseInt(page, 10) || 1;
    limit = parseInt(limit, 10) || 10;

    const filter = { isDeleted: false };

    if (status) {
        filter.status = status;
    }

    // Search query matches title, summary, rootCause
    if (search) {
        filter.$or = [
            { title: { $regex: search, $options: "i" } },
            { summary: { $regex: search, $options: "i" } },
            { rootCause: { $regex: search, $options: "i" } }
        ];
    }

    // Date filters apply to createdAt
    if (startDate || endDate) {
        filter.createdAt = {};
        if (startDate) filter.createdAt.$gte = new Date(startDate);
        if (endDate) {
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);
            filter.createdAt.$lte = end;
        }
    }

    const total = await Postmortem.countDocuments(filter);
    const pages = Math.ceil(total / limit) || 1;
    const skip = (page - 1) * limit;

    const postmortems = await Postmortem.find(filter)
        .populate("incident", "title severity status")
        .populate("createdBy", "name email")
        .populate("contributors.user", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

    return {
        postmortems,
        total,
        page,
        pages,
        limit
    };
};

/**
 * Retrieve complete postmortem details with populates
 */
const getPostmortemById = async (id) => {
    const postmortem = await Postmortem.findOne({ _id: id, isDeleted: false })
        .populate("incident")
        .populate("createdBy", "name email")
        .populate("approvedBy", "name email")
        .populate("contributors.user", "name email")
        .populate("actionItems.owner", "name email");

    if (!postmortem) {
        const error = new Error("Postmortem report not found");
        error.statusCode = 404;
        throw error;
    }

    return postmortem;
};

/**
 * Update a draft postmortem
 */
const updatePostmortem = async (id, data, user) => {
    const postmortem = await Postmortem.findOne({ _id: id, isDeleted: false });
    if (!postmortem) {
        const error = new Error("Postmortem report not found");
        error.statusCode = 404;
        throw error;
    }

    // Enforce edit access
    verifyEditAccess(postmortem, user);

    // Draft edits only
    if (postmortem.status !== "Draft" && postmortem.status !== "UnderReview") {
        const error = new Error(`Cannot update postmortem. Only reports in Draft or UnderReview can be edited. Current status: ${postmortem.status}`);
        error.statusCode = 400;
        throw error;
    }

    // Update fields
    const allowedFields = ["title", "summary", "rootCause", "impact", "lessonsLearned"];
    allowedFields.forEach(field => {
        if (data[field] !== undefined) {
            postmortem[field] = data[field];
        }
    });

    // Handle timeline array updates if provided
    if (data.timeline) {
        postmortem.timeline = data.timeline;
    }

    const saved = await postmortem.save();
    broadcastDashboardUpdate();
    return saved;
};

/**
 * Soft delete a postmortem report (Admin only)
 */
const deletePostmortem = async (id, user) => {
    if (user.role !== "Admin") {
        const error = new Error("Forbidden: Only an Admin can delete postmortem reports");
        error.statusCode = 403;
        throw error;
    }

    const postmortem = await Postmortem.findOne({ _id: id, isDeleted: false });
    if (!postmortem) {
        const error = new Error("Postmortem report not found");
        error.statusCode = 404;
        throw error;
    }

    postmortem.isDeleted = true;
    const saved = await postmortem.save();
    broadcastDashboardUpdate();
    return saved;
};

/**
 * Submit postmortem: Draft -> UnderReview
 */
const submitPostmortem = async (id, user) => {
    const postmortem = await Postmortem.findOne({ _id: id, isDeleted: false });
    if (!postmortem) {
        const error = new Error("Postmortem report not found");
        error.statusCode = 404;
        throw error;
    }

    verifyEditAccess(postmortem, user);

    if (postmortem.status !== "Draft") {
        const error = new Error("Only Draft postmortems can be submitted for review");
        error.statusCode = 400;
        throw error;
    }

    postmortem.status = "UnderReview";
    const saved = await postmortem.save();

    // Notify Reviewers (Admins and Managers)
    const reviewers = await User.find({ role: { $in: ["Admin", "Manager"] }, isActive: true });
    for (const rev of reviewers) {
        await notificationQueue.add("postmortem-review", {
            recipient: rev._id.toString(),
            title: "Postmortem Submitted for Review",
            message: `The postmortem report "${postmortem.title}" is pending your review.`,
            type: "SYSTEM",
            referenceId: postmortem._id,
            referenceType: "Postmortem"
        });
    }

    broadcastDashboardUpdate();
    return saved;
};

/**
 * Approve postmortem: UnderReview -> Approved (Admin/Manager only)
 */
const approvePostmortem = async (id, user) => {
    if (!["Admin", "Manager"].includes(user.role)) {
        const error = new Error("Forbidden: Only an Admin or Manager can approve postmortems");
        error.statusCode = 403;
        throw error;
    }

    const postmortem = await Postmortem.findOne({ _id: id, isDeleted: false });
    if (!postmortem) {
        const error = new Error("Postmortem report not found");
        error.statusCode = 404;
        throw error;
    }

    if (postmortem.status !== "UnderReview") {
        const error = new Error("Only postmortems UnderReview can be approved");
        error.statusCode = 400;
        throw error;
    }

    postmortem.status = "Approved";
    postmortem.approvedBy = user._id;
    const saved = await postmortem.save();

    // Notify Contributors
    for (const contributor of postmortem.contributors) {
        if (contributor.user) {
            await notificationQueue.add("postmortem-approved", {
                recipient: contributor.user.toString(),
                title: "Postmortem Approved",
                message: `The postmortem report "${postmortem.title}" has been approved by ${user.name}.`,
                type: "SYSTEM",
                referenceId: postmortem._id,
                referenceType: "Postmortem"
            });
        }
    }

    broadcastDashboardUpdate();
    return saved;
};

/**
 * Publish postmortem: Approved -> Published
 */
const publishPostmortem = async (id, user) => {
    const postmortem = await Postmortem.findOne({ _id: id, isDeleted: false });
    if (!postmortem) {
        const error = new Error("Postmortem report not found");
        error.statusCode = 404;
        throw error;
    }

    verifyEditAccess(postmortem, user);

    if (postmortem.status !== "Approved") {
        const error = new Error("Only Approved postmortems can be published");
        error.statusCode = 400;
        throw error;
    }

    postmortem.status = "Published";
    postmortem.publishedAt = new Date();
    const saved = await postmortem.save();

    // Notify all contributors
    for (const contributor of postmortem.contributors) {
        if (contributor.user) {
            await notificationQueue.add("postmortem-published", {
                recipient: contributor.user.toString(),
                title: "Postmortem Published",
                message: `The postmortem report "${postmortem.title}" has been published.`,
                type: "SYSTEM",
                referenceId: postmortem._id,
                referenceType: "Postmortem"
            });
        }
    }

    broadcastDashboardUpdate();
    return saved;
};

/**
 * Archive postmortem: Published -> Archived
 */
const archivePostmortem = async (id, user) => {
    const postmortem = await Postmortem.findOne({ _id: id, isDeleted: false });
    if (!postmortem) {
        const error = new Error("Postmortem report not found");
        error.statusCode = 404;
        throw error;
    }

    verifyEditAccess(postmortem, user);

    if (postmortem.status !== "Published") {
        const error = new Error("Only Published postmortems can be archived");
        error.statusCode = 400;
        throw error;
    }

    postmortem.status = "Archived";
    const saved = await postmortem.save();
    broadcastDashboardUpdate();
    return saved;
};

/**
 * Add Contributor
 */
const addContributor = async (id, userId, user) => {
    const postmortem = await Postmortem.findOne({ _id: id, isDeleted: false });
    if (!postmortem) {
        const error = new Error("Postmortem report not found");
        error.statusCode = 404;
        throw error;
    }

    verifyEditAccess(postmortem, user);

    // Validate target user exists and is active
    const targetUser = await User.findOne({ _id: userId, isActive: true });
    if (!targetUser) {
        const error = new Error("Target contributor user not found or deactivated");
        error.statusCode = 404;
        throw error;
    }

    // Check if already a contributor
    if (postmortem.contributors.some(c => c.user && c.user.toString() === userId.toString())) {
        const error = new Error("User is already a contributor on this report");
        error.statusCode = 400;
        throw error;
    }

    postmortem.contributors.push({ user: userId });
    const saved = await postmortem.save();

    // Notify contributor
    await notificationQueue.add("contributor-added", {
        recipient: userId.toString(),
        title: "Added as Postmortem Contributor",
        message: `You have been added as a contributor to postmortem report "${postmortem.title}".`,
        type: "SYSTEM",
        referenceId: postmortem._id,
        referenceType: "Postmortem"
    });

    return saved;
};

/**
 * Remove Contributor
 */
const removeContributor = async (id, userId, user) => {
    const postmortem = await Postmortem.findOne({ _id: id, isDeleted: false });
    if (!postmortem) {
        const error = new Error("Postmortem report not found");
        error.statusCode = 404;
        throw error;
    }

    verifyEditAccess(postmortem, user);

    const index = postmortem.contributors.findIndex(c => c.user && c.user.toString() === userId.toString());
    if (index === -1) {
        const error = new Error("User is not a contributor on this report");
        error.statusCode = 404;
        throw error;
    }

    postmortem.contributors.splice(index, 1);
    const saved = await postmortem.save();
    return saved;
};

/**
 * Add Action Item
 */
const addActionItem = async (id, actionItemData, user) => {
    const postmortem = await Postmortem.findOne({ _id: id, isDeleted: false });
    if (!postmortem) {
        const error = new Error("Postmortem report not found");
        error.statusCode = 404;
        throw error;
    }

    verifyEditAccess(postmortem, user);

    const { title, description, owner, dueDate } = actionItemData;

    // Validate owner exists and is active
    const targetOwner = await User.findOne({ _id: owner, isActive: true });
    if (!targetOwner) {
        const error = new Error("Action item owner not found or deactivated");
        error.statusCode = 404;
        throw error;
    }

    postmortem.actionItems.push({
        title,
        description,
        owner,
        dueDate: new Date(dueDate),
        status: "Open"
    });

    const saved = await postmortem.save();
    const createdItem = saved.actionItems[saved.actionItems.length - 1];

    // Notify owner
    await notificationQueue.add("action-item-assigned", {
        recipient: owner.toString(),
        title: "New Action Item Assigned",
        message: `You have been assigned the action item "${title}" for postmortem "${postmortem.title}".`,
        type: "SYSTEM",
        referenceId: postmortem._id,
        referenceType: "Postmortem"
    });

    broadcastDashboardUpdate();
    return saved;
};

/**
 * Update Action Item
 */
const updateActionItem = async (id, actionItemId, actionItemData, user) => {
    const postmortem = await Postmortem.findOne({ _id: id, isDeleted: false });
    if (!postmortem) {
        const error = new Error("Postmortem report not found");
        error.statusCode = 404;
        throw error;
    }

    verifyEditAccess(postmortem, user);

    const item = postmortem.actionItems.id(actionItemId);
    if (!item) {
        const error = new Error("Action item not found");
        error.statusCode = 404;
        throw error;
    }

    const { title, description, owner, dueDate, status } = actionItemData;

    let ownerChanged = false;
    let oldOwnerId = item.owner.toString();

    if (owner !== undefined && owner.toString() !== oldOwnerId) {
        // Validate new owner exists and is active
        const targetOwner = await User.findOne({ _id: owner, isActive: true });
        if (!targetOwner) {
            const error = new Error("New action item owner not found or deactivated");
            error.statusCode = 404;
            throw error;
        }
        item.owner = owner;
        ownerChanged = true;
    }

    if (title !== undefined) item.title = title;
    if (description !== undefined) item.description = description;
    if (dueDate !== undefined) item.dueDate = new Date(dueDate);
    if (status !== undefined) item.status = status;

    const saved = await postmortem.save();

    // Notify owner if changed
    if (ownerChanged) {
        await notificationQueue.add("action-item-reassigned", {
            recipient: item.owner.toString(),
            title: "Action Item Assigned to You",
            message: `You have been reassigned the action item "${item.title}" for postmortem "${postmortem.title}".`,
            type: "SYSTEM",
            referenceId: postmortem._id,
            referenceType: "Postmortem"
        });
    }

    broadcastDashboardUpdate();
    return saved;
};

/**
 * Delete Action Item
 */
const deleteActionItem = async (id, actionItemId, user) => {
    const postmortem = await Postmortem.findOne({ _id: id, isDeleted: false });
    if (!postmortem) {
        const error = new Error("Postmortem report not found");
        error.statusCode = 404;
        throw error;
    }

    verifyEditAccess(postmortem, user);

    const index = postmortem.actionItems.findIndex(item => item._id.toString() === actionItemId.toString());
    if (index === -1) {
        const error = new Error("Action item not found");
        error.statusCode = 404;
        throw error;
    }

    postmortem.actionItems.splice(index, 1);
    const saved = await postmortem.save();
    broadcastDashboardUpdate();
    return saved;
};

/**
 * Background Reminders System scan logic (Runs 7, 3, 1 day due alerts)
 */
const checkAndSendActionItemReminders = async () => {
    const getRange = (days) => {
        const start = new Date();
        start.setDate(start.getDate() + days);
        start.setHours(0, 0, 0, 0);

        const end = new Date();
        end.setDate(end.getDate() + days);
        end.setHours(23, 59, 59, 999);

        return { start, end };
    };

    const range1 = getRange(1);
    const range3 = getRange(3);
    const range7 = getRange(7);

    // Find all postmortems that are not deleted and have incomplete items due on any of these dates
    const postmortems = await Postmortem.find({
        isDeleted: false,
        actionItems: {
            $elemMatch: {
                status: { $ne: "Completed" },
                $or: [
                    { dueDate: { $gte: range1.start, $lte: range1.end } },
                    { dueDate: { $gte: range3.start, $lte: range3.end } },
                    { dueDate: { $gte: range7.start, $lte: range7.end } }
                ]
            }
        }
    }).populate("actionItems.owner", "name email");

    let reminderCount = 0;

    for (const postmortem of postmortems) {
        for (const item of postmortem.actionItems) {
            if (item.status === "Completed") continue;

            let daysBefore = null;
            if (item.dueDate >= range1.start && item.dueDate <= range1.end) {
                daysBefore = 1;
            } else if (item.dueDate >= range3.start && item.dueDate <= range3.end) {
                daysBefore = 3;
            } else if (item.dueDate >= range7.start && item.dueDate <= range7.end) {
                daysBefore = 7;
            }

            if (daysBefore !== null) {
                const ownerId = item.owner._id.toString();
                const ownerEmail = item.owner.email;
                const title = `Action Item Due in ${daysBefore} Day${daysBefore > 1 ? "s" : ""}`;
                const message = `Action item "${item.title}" for postmortem "${postmortem.title}" is due in ${daysBefore} day${daysBefore > 1 ? "s" : ""}.`;

                // Queue notification
                await notificationQueue.add("action-item-due-soon-notification", {
                    recipient: ownerId,
                    title,
                    message,
                    type: "SYSTEM",
                    referenceId: postmortem._id,
                    referenceType: "Postmortem"
                });

                // Queue email reminder
                await emailQueue.add("action-item-due-soon-email", {
                    userId: ownerId,
                    email: ownerEmail,
                    subject: `SentinelOps Reminder: ${title}`,
                    body: `Hi ${item.owner.name},\n\nThis is a reminder that the following action item is due in ${daysBefore} day${daysBefore > 1 ? "s" : ""}:\n\nPostmortem: ${postmortem.title}\nAction Item: ${item.title}\nDescription: ${item.description || "N/A"}\nDue Date: ${item.dueDate.toLocaleDateString()}\n\nPlease update its status inside the application.\n\nBest,\nSentinelOps Incident Response Team`
                });

                reminderCount++;
            }
        }
    }

    console.log(`[RemindersEngine] Scan finished. Queued ${reminderCount} action item due alerts.`);
    return reminderCount;
};

/**
 * Fetch Postmortem stats metrics
 */
const getPostmortemStats = async () => {
    const postmortems = await Postmortem.find({ isDeleted: false });

    const stats = {
        totalPostmortems: postmortems.length,
        draftCount: 0,
        reviewCount: 0,
        publishedCount: 0,
        archivedCount: 0,
        openActionItems: 0,
        completedActionItems: 0
    };

    postmortems.forEach(p => {
        if (p.status === "Draft") stats.draftCount++;
        else if (p.status === "UnderReview") stats.reviewCount++;
        else if (p.status === "Approved" || p.status === "Published") stats.publishedCount++; // Note: Approved reports represent published progression, let's splits precisely:
        // Wait, prompt says: draftCount, reviewCount, publishedCount, archivedCount.
        // Let's map exactly:
        // Draft -> draftCount
        // UnderReview -> reviewCount
        // Approved, Published -> publishedCount
        // Archived -> archivedCount
        if (p.status === "Archived") stats.archivedCount++;

        p.actionItems.forEach(item => {
            if (item.status === "Completed") {
                stats.completedActionItems++;
            } else {
                stats.openActionItems++;
            }
        });
    });

    // Let's refine publishedCount: we count status === "Published" or status === "Approved" as publishedCount, or check them. Let's count status === "Published" or status === "Approved" as publishedCount to capture both.
    stats.publishedCount = postmortems.filter(p => ["Approved", "Published"].includes(p.status)).length;

    return stats;
};

module.exports = {
    createPostmortem,
    getPostmortems,
    getPostmortemById,
    updatePostmortem,
    deletePostmortem,
    submitPostmortem,
    approvePostmortem,
    publishPostmortem,
    archivePostmortem,
    addContributor,
    removeContributor,
    addActionItem,
    updateActionItem,
    deleteActionItem,
    checkAndSendActionItemReminders,
    getPostmortemStats
};
