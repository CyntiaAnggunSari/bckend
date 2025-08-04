"use strict";

const guruController = require("../../controllers/guru");
const authorization = require("../../middlewares/authorization");

module.exports = async function (fastify, opts) {
  fastify.addHook("preHandler", authorization);
  fastify.post("/list", guruController.listGuru(fastify));
};
