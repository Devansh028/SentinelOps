const Runbook = require("../models/Runbook");

const getRunbooks = async (req, res, next) => {
    try {
        const { search, category } = req.query;
        const query = {};

        if (category) {
            query.category = category;
        }
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: "i" } },
                { content: { $regex: search, $options: "i" } }
            ];
        }

        const runbooks = await Runbook.find(query)
            .populate("createdBy", "name email")
            .populate("team", "name")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            data: { runbooks }
        });
    } catch (error) {
        next(error);
    }
};

const getRunbook = async (req, res, next) => {
    try {
        const runbook = await Runbook.findById(req.params.id)
            .populate("createdBy", "name email")
            .populate("team", "name");

        if (!runbook) {
            return res.status(404).json({ success: false, message: "Runbook not found" });
        }

        return res.status(200).json({
            success: true,
            data: { runbook }
        });
    } catch (error) {
        next(error);
    }
};

const createRunbook = async (req, res, next) => {
    try {
        const { title, content, category, team } = req.body;
        const runbook = await Runbook.create({
            title,
            content,
            category,
            team: team || null,
            createdBy: req.user._id
        });

        return res.status(201).json({
            success: true,
            data: { runbook }
        });
    } catch (error) {
        next(error);
    }
};

const updateRunbook = async (req, res, next) => {
    try {
        const { title, content, category, team } = req.body;
        const runbook = await Runbook.findByIdAndUpdate(
            req.params.id,
            { title, content, category, team, $inc: { version: 1 } },
            { new: true, runValidators: true }
        );

        if (!runbook) {
            return res.status(404).json({ success: false, message: "Runbook not found" });
        }

        return res.status(200).json({
            success: true,
            data: { runbook }
        });
    } catch (error) {
        next(error);
    }
};

const deleteRunbook = async (req, res, next) => {
    try {
        const runbook = await Runbook.findByIdAndDelete(req.params.id);

        if (!runbook) {
            return res.status(404).json({ success: false, message: "Runbook not found" });
        }

        return res.status(200).json({
            success: true,
            message: "Runbook deleted successfully",
            data: { runbook }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getRunbooks,
    getRunbook,
    createRunbook,
    updateRunbook,
    deleteRunbook
};
