const authController = require('../../controllers/auth')

module.exports = async function (fastify, opts) {
    fastify.post('/login', authController.login(fastify))   
}