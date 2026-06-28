const teamService = require("../services/teamService");

/**
 * Format a team document to append memberCount dynamically
 * @param {Object} team - The team mongoose document or object
 * @returns {Object} Clean team object with memberCount field
 */
const formatTeam = (team) => {
    if (!team) return null;
    const teamObj = team.toObject ? team.toObject() : team;
    teamObj.memberCount = teamObj.members ? teamObj.members.length : 0;
    return teamObj;
};

/**
 * Create team
 * POST /api/v1/teams
 */
const createTeam = async (req, res, next) => {
    try {
        const team = await teamService.createTeam(req.body, req.user._id);
        return res.status(201).json({
            success: true,
            message: "Team created successfully",
            data: { team: formatTeam(team) }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get all teams
 * GET /api/v1/teams
 */
const getTeams = async (req, res, next) => {
    try {
        const result = await teamService.getTeams(req.query);
        result.teams = result.teams.map(formatTeam);
        return res.status(200).json({
            success: true,
            message: "Teams retrieved successfully",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get dashboard statistics for teams
 * GET /api/v1/teams/stats
 */
const getStats = async (req, res, next) => {
    try {
        const stats = await teamService.getStats();
        return res.status(200).json({
            success: true,
            message: "Team statistics retrieved successfully",
            data: stats
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get team by ID
 * GET /api/v1/teams/:id
 */
const getTeam = async (req, res, next) => {
    try {
        const team = await teamService.getTeamById(req.params.id);
        return res.status(200).json({
            success: true,
            message: "Team details retrieved successfully",
            data: { team: formatTeam(team) }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update team attributes
 * PUT /api/v1/teams/:id
 */
const updateTeam = async (req, res, next) => {
    try {
        const team = await teamService.updateTeam(req.params.id, req.body);
        return res.status(200).json({
            success: true,
            message: "Team updated successfully",
            data: { team: formatTeam(team) }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Soft delete a team
 * DELETE /api/v1/teams/:id
 */
const deleteTeam = async (req, res, next) => {
    try {
        const team = await teamService.deleteTeam(req.params.id);
        return res.status(200).json({
            success: true,
            message: "Team deactivated successfully",
            data: { team: formatTeam(team) }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Add a member to a team
 * POST /api/v1/teams/:id/members
 */
const addMember = async (req, res, next) => {
    try {
        const team = await teamService.addMember(req.params.id, req.body.userId);
        return res.status(200).json({
            success: true,
            message: "Member added to team successfully",
            data: { team: formatTeam(team) }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Remove a member from a team
 * DELETE /api/v1/teams/:id/members/:userId
 */
const removeMember = async (req, res, next) => {
    try {
        const team = await teamService.removeMember(req.params.id, req.params.userId);
        return res.status(200).json({
            success: true,
            message: "Member removed from team successfully",
            data: { team: formatTeam(team) }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Assign a member as team lead
 * PUT /api/v1/teams/:id/lead
 */
const assignLead = async (req, res, next) => {
    try {
        const team = await teamService.assignLead(req.params.id, req.body.teamLead);
        return res.status(200).json({
            success: true,
            message: "Team lead assigned successfully",
            data: { team: formatTeam(team) }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createTeam,
    getTeams,
    getStats,
    getTeam,
    updateTeam,
    deleteTeam,
    addMember,
    removeMember,
    assignLead
};
