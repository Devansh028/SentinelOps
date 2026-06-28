require("dotenv").config({ path: "c:/Users/Devansh/Desktop/Sentinelops/server/.env" });

// Mock bullmq and redis to bypass offline Redis dependencies in test environment
const mockQueue = {
    add: async (name, data, opts) => {
        console.log(`[MOCK QUEUE] Job added: ${name}`, JSON.stringify(data));
        return { id: "mock-job-id", name, data, opts, remove: async () => {} };
    },
    getJob: async (id) => null
};
const mockWorker = {
    on: () => {}
};
require("module").prototype.require = new Proxy(require("module").prototype.require, {
    apply(target, thisArg, argArray) {
        const name = argArray[0];
        if (name === "bullmq") {
            return {
                Queue: function() { return mockQueue; },
                Worker: function() { return mockWorker; },
                connection: {}
            };
        }
        if (name === "redis") {
            return {
                createClient: () => ({
                    on: () => {},
                    connect: async () => {},
                    quit: async () => {}
                })
            };
        }
        return Reflect.apply(target, thisArg, argArray);
    }
});

const mongoose = require("mongoose");
const app = require("./src/app");
const User = require("./src/models/User");
const Team = require("./src/models/Team");
const SLAPolicy = require("./src/models/SLAPolicy");
const SLATracking = require("./src/models/SLATracking");
const Incident = require("./src/models/Incident");
const MonitoringSource = require("./src/models/MonitoringSource");
const IncomingAlert = require("./src/models/IncomingAlert");
const AlertRule = require("./src/models/AlertRule");
const IncidentTimeline = require("./src/models/IncidentTimeline");
const slaService = require("./src/services/slaService");

const PORT = 5002;
const BASE_URL = `http://localhost:${PORT}/api/v1`;

async function runTests() {
    let server;
    try {
        console.log("Connecting to database at:", process.env.MONGO_URI);
        await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/Sentinelops");
        console.log("DB connected successfully.");

        // Clear existing test records to ensure idempotency
        await User.deleteMany({ email: /test.*@example\.com/ });
        await Team.deleteMany({ name: /Test Team/ });
        await SLAPolicy.deleteMany({});
        await SLATracking.deleteMany({});
        await Incident.deleteMany({});
        await MonitoringSource.deleteMany({});
        await IncomingAlert.deleteMany({});
        await AlertRule.deleteMany({});
        await IncidentTimeline.deleteMany({});
        console.log("Cleaned up existing database test records.");

        // Start Express server
        server = app.listen(PORT, () => {
            console.log(`Test server running on port ${PORT}`);
        });

        // 1. Setup Users (Admin & Developer)
        console.log("\n--- Setup: Creating Users & Team ---");
        const adminUser = await User.create({
            name: "Test Admin",
            email: "test_admin@example.com",
            password: "adminpassword123",
            role: "Admin"
        });

        const devUser = await User.create({
            name: "Test Dev",
            email: "test_dev@example.com",
            password: "devpassword123",
            role: "Developer"
        });

        const team = await Team.create({
            name: "Test Team Webhooks",
            description: "Team for webhook test routing",
            members: [devUser._id],
            teamLead: adminUser._id
        });

        console.log("Setup users and team successfully.");

        // Logins to obtain JWT tokens
        const loginAdminRes = await fetch(`${BASE_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: "test_admin@example.com", password: "adminpassword123" })
        });
        const loginAdminData = await loginAdminRes.json();
        const adminToken = loginAdminData.data.token;

        const loginDevRes = await fetch(`${BASE_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: "test_dev@example.com", password: "devpassword123" })
        });
        const loginDevData = await loginDevRes.json();
        const devToken = loginDevData.data.token;

        console.log("Obtained JWT tokens for Admin and Developer.");

        // 2. Test SLA Policies CRUD
        console.log("\n--- Test 1: SLA Policies CRUD ---");
        const p1Data = {
            name: "Critical P1 Policy",
            severity: "P1",
            responseTimeMinutes: 5,
            resolutionTimeMinutes: 30,
            isActive: true
        };

        const createRes = await fetch(`${BASE_URL}/slas`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${adminToken}`
            },
            body: JSON.stringify(p1Data)
        });
        const createData = await createRes.json();
        console.log("Create SLA Policy Status:", createRes.status);
        console.log("Create SLA Policy Data:", JSON.stringify(createData, null, 2));

        if (createRes.status !== 201 || !createData.success) {
            throw new Error("Failed to create SLA Policy");
        }

        const policyId = createData.data.policy._id;

        // Create secondary active policy of same severity (should deactivate previous one)
        const p1Data2 = {
            name: "New Critical P1 Policy",
            severity: "P1",
            responseTimeMinutes: 10,
            resolutionTimeMinutes: 60,
            isActive: true
        };
        const createRes2 = await fetch(`${BASE_URL}/slas`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${adminToken}`
            },
            body: JSON.stringify(p1Data2)
        });
        const createData2 = await createRes2.json();
        console.log("Create Second SLA Policy Status:", createRes2.status);

        // Fetch first policy to verify it was automatically deactivated
        const getPolicyRes = await fetch(`${BASE_URL}/slas/${policyId}`, {
            headers: { "Authorization": `Bearer ${adminToken}` }
        });
        const getPolicyData = await getPolicyRes.json();
        console.log("First policy isActive value after second created:", getPolicyData.data.policy.isActive);
        if (getPolicyData.data.policy.isActive !== false) {
            throw new Error("Secondary active policy did not deactivate previous one");
        }

        // Test Non-admin role write blocking
        const devWriteRes = await fetch(`${BASE_URL}/slas`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${devToken}`
            },
            body: JSON.stringify(p1Data)
        });
        console.log("Developer create policy response status (should be 403):", devWriteRes.status);
        if (devWriteRes.status !== 403) {
            throw new Error("Developer was wrongly allowed to write SLA policy");
        }

        // 3. Incident Creation and SLA Tracking calculation
        console.log("\n--- Test 2: Incident Creation with SLA Tracking ---");
        const incidentData = {
            title: "Test Incident DB Crash",
            description: "Primary database node offline",
            severity: "P1",
            team: team._id,
            escalationDelay: 10
        };

        const createIncidentRes = await fetch(`${BASE_URL}/incidents`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${adminToken}`
            },
            body: JSON.stringify(incidentData)
        });
        const createIncidentData = await createIncidentRes.json();
        console.log("Create Incident Status:", createIncidentRes.status);
        if (createIncidentRes.status !== 201) {
            throw new Error("Incident creation failed");
        }

        const incidentId = createIncidentData.data.incident._id;

        // Fetch SLA tracking record for the incident
        const getTrackingRes = await fetch(`${BASE_URL}/slas/tracking/${incidentId}`, {
            headers: { "Authorization": `Bearer ${adminToken}` }
        });
        const getTrackingData = await getTrackingRes.json();
        console.log("SLA Tracking details:", JSON.stringify(getTrackingData, null, 2));

        if (getTrackingRes.status !== 200 || !getTrackingData.success) {
            throw new Error("SLA tracking record not generated automatically for incident");
        }

        const tracking = getTrackingData.data.tracking;
        const incidentCreatedAt = new Date(createIncidentData.data.incident.createdAt).getTime();
        const responseDueAt = new Date(tracking.responseDueAt).getTime();
        const resolutionDueAt = new Date(tracking.resolutionDueAt).getTime();

        // Second P1 policy (responseTimeMinutes: 10, resolutionTimeMinutes: 60) was active
        const expectedResponseDiff = 10 * 60 * 1000;
        const expectedResolutionDiff = 60 * 60 * 1000;

        console.log("Response target diff (ms):", responseDueAt - incidentCreatedAt, "Expected:", expectedResponseDiff);
        console.log("Resolution target diff (ms):", resolutionDueAt - incidentCreatedAt, "Expected:", expectedResolutionDiff);

        if (Math.abs((responseDueAt - incidentCreatedAt) - expectedResponseDiff) > 1000 ||
            Math.abs((resolutionDueAt - incidentCreatedAt) - expectedResolutionDiff) > 1000) {
            throw new Error("SLA due dates were calculated incorrectly");
        }

        // 4. Test Monitoring Webhooks
        console.log("\n--- Test 3: Monitoring Source and Webhook Receivers ---");
        // Create monitoring source
        const sourceData = {
            name: "Prometheus Production Cluster",
            provider: "Prometheus",
            webhookSecret: "secret-token-123"
        };
        const createSourceRes = await fetch(`${BASE_URL}/integrations/sources`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${adminToken}`
            },
            body: JSON.stringify(sourceData)
        });
        const createSourceData = await createSourceRes.json();
        console.log("Create Source Status:", createSourceRes.status);
        if (createSourceRes.status !== 201) {
            throw new Error("Failed to create monitoring source");
        }

        const sourceId = createSourceData.data.source._id;

        // Try calling webhook with WRONG secret
        const webhookBadRes = await fetch(`${BASE_URL}/integrations/webhooks/Prometheus?secret=wrong-secret`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ alerts: [] })
        });
        console.log("Webhook bad secret status (should be 401):", webhookBadRes.status);
        if (webhookBadRes.status !== 401) {
            throw new Error("Webhook allowed requests with invalid secret token");
        }

        // Try calling webhook with CORRECT secret, but no alert rules matched
        const prometheusPayload = {
            alerts: [{
                status: "firing",
                labels: { alertname: "DiskSpaceLow", severity: "warning" },
                annotations: { summary: "Disk space is low on server A", description: "Disk usage has reached 88%" }
            }]
        };

        const webhookOkRes = await fetch(`${BASE_URL}/integrations/webhooks/Prometheus?secret=secret-token-123`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(prometheusPayload)
        });
        const webhookOkData = await webhookOkRes.json();
        console.log("Webhook OK status:", webhookOkRes.status);
        console.log("Webhook OK response data:", JSON.stringify(webhookOkData, null, 2));

        if (webhookOkRes.status !== 200 || webhookOkData.data[0].alert.status !== "Received") {
            throw new Error("Webhook alert processing failed or status was not Received");
        }

        // 5. Alert Rules & Auto Incident Creation
        console.log("\n--- Test 4: Alert Rules Engine & Incident Routing ---");
        // Create rule matching "CPU > 90%"
        const ruleData = {
            name: "CPU High Warning Rule",
            condition: "CPU > 90%",
            severity: "P1",
            team: team._id,
            autoCreateIncident: true
        };
        const createRuleRes = await fetch(`${BASE_URL}/integrations/rules`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${adminToken}`
            },
            body: JSON.stringify(ruleData)
        });
        const createRuleData = await createRuleRes.json();
        console.log("Create Rule Status:", createRuleRes.status);
        if (createRuleRes.status !== 201) {
            throw new Error("Failed to create Alert Rule");
        }

        // Send alert containing rule condition in title/message
        const matchingPayload = {
            alerts: [{
                status: "firing",
                labels: { alertname: "CPU alert", severity: "critical" },
                annotations: { summary: "CPU > 90% detected on production node", description: "Node CPU utilization is at 94%" }
            }]
        };

        const webhookMatchRes = await fetch(`${BASE_URL}/integrations/webhooks/Prometheus?secret=secret-token-123`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(matchingPayload)
        });
        const webhookMatchData = await webhookMatchRes.json();
        console.log("Webhook rule match status:", webhookMatchRes.status);
        console.log("Webhook rule match response data:", JSON.stringify(webhookMatchData, null, 2));

        if (webhookMatchRes.status !== 200 || webhookMatchData.data[0].alert.status !== "Processed") {
            throw new Error("Alert was not marked as Processed by the rule engine");
        }
        if (!webhookMatchData.data[0].incident) {
            throw new Error("Auto incident creation failed when rule condition matched");
        }

        const createdIncidentId = webhookMatchData.data[0].incident._id;
        console.log("Auto-created Incident ID:", createdIncidentId);

        // Verify the incident details
        const getIncRes = await fetch(`${BASE_URL}/incidents/${createdIncidentId}`, {
            headers: { "Authorization": `Bearer ${adminToken}` }
        });
        const getIncData = await getIncRes.json();
        console.log("Auto-created Incident Team:", getIncData.data.incident.team._id, "Expected Team:", team._id.toString());
        if (getIncData.data.incident.team._id.toString() !== team._id.toString()) {
            throw new Error("Incident was not correctly routed to the rule's assigned team");
        }

        // 6. Alert Deduplication (5-minute window)
        console.log("\n--- Test 5: Alert Deduplication ---");
        // Send the exact same alert immediately
        const webhookDupRes = await fetch(`${BASE_URL}/integrations/webhooks/Prometheus?secret=secret-token-123`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(matchingPayload)
        });
        const webhookDupData = await webhookDupRes.json();
        console.log("Webhook duplicate call status:", webhookDupRes.status);
        console.log("Webhook duplicate response status:", webhookDupData.data[0].alert.status);
        if (webhookDupData.data[0].alert.status !== "Ignored") {
            throw new Error("Duplicate alert was not set to status: Ignored");
        }
        if (webhookDupData.data[0].incident !== null) {
            throw new Error("Duplicate alert triggered duplicate incident creation");
        }

        // 7. SLA Breach Scanning Engine and Escalations
        console.log("\n--- Test 6: SLA Breach Scanning Engine ---");
        // Update the incident created above to be "Triggered" and modify its SLA Tracking record to have a due date in the past
        const pastDate = new Date(Date.now() - 30 * 60 * 1000); // 30 mins ago
        const pastResponseDueAt = new Date(Date.now() - 5 * 60 * 1000); // 5 mins ago (breached)

        // Find tracking record for the first incident
        const trackingRec = await SLATracking.findOne({ incident: incidentId });
        trackingRec.responseDueAt = pastResponseDueAt;
        trackingRec.responseBreached = false;
        await trackingRec.save();

        console.log("Set SLA response due date to past. Triggering SLA breach check scan...");
        
        // Execute background breach checks scan
        const scanResult = await slaService.checkSLABreaches();
        console.log("SLA scan output:", JSON.stringify(scanResult, null, 2));

        if (scanResult.responseBreaches !== 1) {
            throw new Error("Breach scanning engine failed to detect the response breach");
        }

        // Verify the tracking record status has updated
        const trackingUpdated = await SLATracking.findById(trackingRec._id);
        console.log("Updated tracking record responseBreached status:", trackingUpdated.responseBreached);
        if (!trackingUpdated.responseBreached || !trackingUpdated.responseBreachedAt) {
            throw new Error("SLA Tracking record was not marked as breached");
        }

        // Verify timeline event logged
        const timelineEvents = await IncidentTimeline.find({ incident: incidentId, action: "Response SLA Breached" });
        console.log("Number of timeline events for Response SLA Breached:", timelineEvents.length);
        if (timelineEvents.length === 0) {
            throw new Error("No timeline audit event logged for Response SLA Breached");
        }

        // 8. Statistics and Dashboard Metrics
        console.log("\n--- Test 7: SLA & Integration Statistics APIs ---");
        
        // GET SLA stats
        const slaStatsRes = await fetch(`${BASE_URL}/slas/stats`, {
            headers: { "Authorization": `Bearer ${adminToken}` }
        });
        const slaStatsData = await slaStatsRes.json();
        console.log("SLA Stats Response:", JSON.stringify(slaStatsData, null, 2));
        if (slaStatsRes.status !== 200 || !slaStatsData.success) {
            throw new Error("SLA Stats API failed");
        }

        // GET SLA Dashboard Metrics
        const slaDashboardRes = await fetch(`${BASE_URL}/slas/dashboard`, {
            headers: { "Authorization": `Bearer ${adminToken}` }
        });
        const slaDashboardData = await slaDashboardRes.json();
        console.log("SLA Dashboard Metrics Response:", JSON.stringify(slaDashboardData, null, 2));
        if (slaDashboardRes.status !== 200 || !slaDashboardData.success) {
            throw new Error("SLA Dashboard Metrics API failed");
        }

        // GET Integrations stats
        const monitoringStatsRes = await fetch(`${BASE_URL}/integrations/stats`, {
            headers: { "Authorization": `Bearer ${adminToken}` }
        });
        const monitoringStatsData = await monitoringStatsRes.json();
        console.log("Monitoring Stats Response:", JSON.stringify(monitoringStatsData, null, 2));
        if (monitoringStatsRes.status !== 200 || !monitoringStatsData.success) {
            throw new Error("Monitoring Stats API failed");
        }

        console.log("\n==================================================");
        console.log(" ALL SLA AND MONITORING TESTS PASSED SUCCESSFULLY! ");
        console.log("==================================================");

    } catch (error) {
        console.error("\n*** VERIFICATION TEST SUITE FAILED ***");
        console.error(error);
        process.exitCode = 1;
    } finally {
        if (server) {
            console.log("Stopping server...");
            server.close();
        }
        console.log("Disconnecting DB...");
        await mongoose.disconnect();
        console.log("Cleanup complete.");
    }
}

runTests();
