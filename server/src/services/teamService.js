const Team = require("../models/Team");
const User = require("../models/User");

/**
 * Create a new team
 * @param {Object} teamData - Team details
 * @param {string} creatorId - User ID of creator
 * @returns {Promise<Object>} The created team document
 */
const createTeam = async (teamData, creatorId) => {
    const { name, description, teamLead } = teamData;

    // Check for duplicate team name
    const existingTeam = await Team.findOne({ name });
    if (existingTeam) {
        const error = new Error("Team name must be unique");
        error.statusCode = 409; // Conflict
        throw error;
    }

    const team = new Team({
        name,
        description,
        createdBy: creatorId,
        isActive: true,
        members: []
    });

    // If a team lead is assigned at creation
    if (teamLead) {
        // Validate team lead exists
        const user = await User.findById(teamLead);
        if (!user || !user.isActive) {
            const error = new Error("Invalid or inactive user assigned as team lead");
            error.statusCode = 400;
            throw error;
        }

        team.teamLead = teamLead;
        team.members.push(teamLead);
    }

    const savedTeam = await team.save();

    // Sync team lead User document
    if (teamLead) {
        // Pull lead from any existing team's members array
        await Team.updateMany(
            { _id: { $ne: savedTeam._id }, members: teamLead },
            { $pull: { members: teamLead } }
        );
        // Set user's team to new team ID
        await User.findByIdAndUpdate(teamLead, { team: savedTeam._id });
    }

    return savedTeam;
};

/**
 * Get all teams with pagination, searches, and filters
 * @param {Object} query - Query params
 * @returns {Promise<Object>} List of teams and pagination data
 */
const getTeams = async (query) => {
    let { search, isActive, page = 1, limit = 10 } = query;

    page = parseInt(page, 10);
    limit = parseInt(limit, 10);
    if (isNaN(page) || page <= 0) page = 1;
    if (isNaN(limit) || limit <= 0) limit = 10;

    const filter = {};

    // Filter by active status
    if (isActive !== undefined) {
        filter.isActive = isActive === "true";
    }

    // Search by team name
    if (search) {
        filter.name = new RegExp(search, "i");
    }

    const total = await Team.countDocuments(filter);
    const pages = Math.ceil(total / limit) || 1;
    const skip = (page - 1) * limit;

    const teams = await Team.find(filter)
        .populate("teamLead", "-password")
        .populate("members", "-password")
        .skip(skip)
        .limit(limit);

    return {
        teams,
        pagination: {
            total,
            page,
            limit,
            pages
        }
    };
};

/**
 * Get single team details by ID
 * @param {string} id - Team ID
 * @returns {Promise<Object>} Populated team document
 */
const getTeamById = async (id) => {
    const team = await Team.findById(id)
        .populate("teamLead", "-password")
        .populate("members", "-password");

    if (!team) {
        const error = new Error("Team not found");
        error.statusCode = 404;
        throw error;
    }

    return team;
};

/**
 * Update team details
 * @param {string} id - Team ID
 * @param {Object} updateData - Updated attributes
 * @returns {Promise<Object>} Updated team document
 */
const updateTeam = async (id, updateData) => {
    const { name, description, teamLead } = updateData;

    const team = await Team.findById(id);
    if (!team) {
        const error = new Error("Team not found");
        error.statusCode = 404;
        throw error;
    }

    // Check name uniqueness if changed
    if (name && name !== team.name) {
        const existingName = await Team.findOne({ name });
        if (existingName) {
            const error = new Error("Team name must be unique");
            error.statusCode = 409;
            throw error;
        }
        team.name = name;
    }

    if (description !== undefined) {
        team.description = description;
    }

    // Handle team lead updates
    if (teamLead !== undefined) {
        if (teamLead === null) {
            team.teamLead = null;
        } else {
            // Verify user exists
            const user = await User.findById(teamLead);
            if (!user || !user.isActive) {
                const error = new Error("Invalid or inactive user assigned as team lead");
                error.statusCode = 400;
                throw error;
            }

            // Sync: Make sure teamLead belongs to the team members
            if (!team.members.includes(teamLead)) {
                // Pull lead from any existing team's members array
                await Team.updateMany(
                    { _id: { $ne: team._id }, members: teamLead },
                    { $pull: { members: teamLead } }
                );
                team.members.push(teamLead);
                // Set User's team reference
                await User.findByIdAndUpdate(teamLead, { team: team._id });
            }

            team.teamLead = teamLead;
        }
    }

    const updatedTeam = await team.save();
    return getTeamById(updatedTeam._id);
};

/**
 * Soft delete a team
 * @param {string} id - Team ID
 * @returns {Promise<Object>} The deactivated team document
 */
const deleteTeam = async (id) => {
    const team = await Team.findById(id);
    if (!team) {
        const error = new Error("Team not found");
        error.statusCode = 404;
        throw error;
    }

    team.isActive = false;
    const savedTeam = await team.save();
    return getTeamById(savedTeam._id);
};

/**
 * Add a member to a team and update User team field
 * @param {string} teamId - Team ID
 * @param {string} userId - User ID to add
 * @returns {Promise<Object>} Updated team document
 */
const addMember = async (teamId, userId) => {
    const team = await Team.findById(teamId);
    if (!team) {
        const error = new Error("Team not found");
        error.statusCode = 404;
        throw error;
    }

    if (!team.isActive) {
        const error = new Error("Cannot add members to an inactive team");
        error.statusCode = 400;
        throw error;
    }

    // Verify user exists and is active
    const user = await User.findById(userId);
    if (!user || !user.isActive) {
        const error = new Error("Invalid or inactive user");
        error.statusCode = 400;
        throw error;
    }

    // Check if user is already a member
    if (team.members.includes(userId)) {
        const error = new Error("User is already a member of this team");
        error.statusCode = 400;
        throw error;
    }

    // User Synchronization:
    // 1. Pull user from any old team's members list
    await Team.updateMany(
        { _id: { $ne: team._id }, members: userId },
        { $pull: { members: userId } }
    );

    // If they were the teamLead of another team, remove them as lead
    await Team.updateMany(
        { _id: { $ne: team._id }, teamLead: userId },
        { teamLead: null }
    );

    // 2. Add user to new team members list
    team.members.push(userId);
    await team.save();

    // 3. Update user's team reference
    user.team = team._id;
    await user.save();

    return getTeamById(teamId);
};

/**
 * Remove a member from a team and unset User team field
 * @param {string} teamId - Team ID
 * @param {string} userId - User ID to remove
 * @returns {Promise<Object>} Updated team document
 */
const removeMember = async (teamId, userId) => {
    const team = await Team.findById(teamId);
    if (!team) {
        const error = new Error("Team not found");
        error.statusCode = 404;
        throw error;
    }

    // Check if user is in members list
    const memberIndex = team.members.indexOf(userId);
    if (memberIndex === -1) {
        const error = new Error("User is not a member of this team");
        error.statusCode = 404;
        throw error;
    }

    // Remove user from members list
    team.members.splice(memberIndex, 1);

    // If the removed member was the team lead, reset teamLead to null
    if (team.teamLead && team.teamLead.toString() === userId.toString()) {
        team.teamLead = null;
    }

    await team.save();

    // User Synchronization: Remove team reference
    await User.findByIdAndUpdate(userId, { team: null });

    return getTeamById(teamId);
};

/**
 * Assign a member as team lead
 * @param {string} teamId - Team ID
 * @param {string} leadId - User ID to make lead
 * @returns {Promise<Object>} Updated team document
 */
const assignLead = async (teamId, leadId) => {
    const team = await Team.findById(teamId);
    if (!team) {
        const error = new Error("Team not found");
        error.statusCode = 404;
        throw error;
    }

    // Verify lead user belongs to the team
    const isMember = team.members.some(
        (member) => member.toString() === leadId.toString()
    );
    if (!isMember) {
        const error = new Error("User must belong to the team to be assigned as team lead");
        error.statusCode = 400;
        throw error;
    }

    team.teamLead = leadId;
    await team.save();

    return getTeamById(teamId);
};

/**
 * Retrieve team statistics for dashboard
 * @returns {Promise<Object>} Stats details
 */
const getStats = async () => {
    const totalTeams = await Team.countDocuments();
    const activeTeams = await Team.countDocuments({ isActive: true });
    const inactiveTeams = await Team.countDocuments({ isActive: false });

    // Total unique members across all teams (since users can only belong to one team)
    const totalMembers = await User.countDocuments({ team: { $ne: null } });

    return {
        totalTeams,
        activeTeams,
        inactiveTeams,
        totalMembers
    };
};

module.exports = {
    createTeam,
    getTeams,
    getTeamById,
    updateTeam,
    deleteTeam,
    addMember,
    removeMember,
    assignLead,
    getStats
};
