"use strict";

const pengumumanController = require("../../controllers/pengumuman");
const authorization = require("../../middlewares/authorization");

module.exports = async function (fastify, opts) {
  fastify.addHook("preHandler", authorization);
  fastify.post("/list", pengumumanController.listPengumuman(fastify));
};
