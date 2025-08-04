"use strict";

const dashboardController = require("../../controllers/dashboard");
const authorization = require("../../middlewares/authorization");

module.exports = async function (fastify, opts) {
  fastify.addHook("preHandler", authorization);
  fastify.post("/data", dashboardController.getDataDashboard(fastify));
};
