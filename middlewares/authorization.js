const jwt = require("jsonwebtoken");
const fs = require("fs");

module.exports = async (request, reply) => {
  const cert = fs.readFileSync("./keys/public.pem");
  const token = request.headers.authorization;
  jwt.verify(token, cert, { algorithms: ["RS256"] }, function (err, payload) {
    if (err) {
      return reply.code(401).send({
        statusCode: 401,
        message: "Unauthorized",
      });
    }
    request.user = payload;
  });
};
