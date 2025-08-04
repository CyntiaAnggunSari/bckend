"use strict";

const fp = require("fastify-plugin");

require("dotenv").config();

module.exports = fp(async function (fastify, opts) {
  await fastify.register(require("@fastify/mysql"), {
    promise: true,
    connectionString: `mysql://${process.env.DB_USERNAME}:${process.env.DB_PASSWORD}@${process.env.DB_CONNECTION}/${process.env.DB_NAME}`,
  });
});
