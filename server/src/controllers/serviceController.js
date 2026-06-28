const Service = require("../models/Service");

const getServices = async (req, res, next) => {
    try {
        const services = await Service.find()
            .populate("owner", "name")
            .populate("dependencies", "name status");

        return res.status(200).json({
            success: true,
            data: { services }
        });
    } catch (error) {
        next(error);
    }
};

const getService = async (req, res, next) => {
    try {
        const service = await Service.findById(req.params.id)
            .populate("owner", "name")
            .populate("dependencies", "name status");

        if (!service) {
            return res.status(404).json({ success: false, message: "Service not found" });
        }

        return res.status(200).json({
            success: true,
            data: { service }
        });
    } catch (error) {
        next(error);
    }
};

const createService = async (req, res, next) => {
    try {
        const { name, description, status, owner, dependencies } = req.body;
        const service = await Service.create({
            name,
            description,
            status,
            owner,
            dependencies: dependencies || []
        });

        return res.status(201).json({
            success: true,
            data: { service }
        });
    } catch (error) {
        next(error);
    }
};

const updateService = async (req, res, next) => {
    try {
        const { name, description, status, owner, dependencies } = req.body;
        const service = await Service.findByIdAndUpdate(
            req.params.id,
            { name, description, status, owner, dependencies: dependencies || [] },
            { new: true, runValidators: true }
        );

        if (!service) {
            return res.status(404).json({ success: false, message: "Service not found" });
        }

        return res.status(200).json({
            success: true,
            data: { service }
        });
    } catch (error) {
        next(error);
    }
};

const deleteService = async (req, res, next) => {
    try {
        const service = await Service.findByIdAndDelete(req.params.id);

        if (!service) {
            return res.status(404).json({ success: false, message: "Service not found" });
        }

        return res.status(200).json({
            success: true,
            message: "Service deleted successfully",
            data: { service }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getServices,
    getService,
    createService,
    updateService,
    deleteService
};
