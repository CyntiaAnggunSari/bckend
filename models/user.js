"use strict";

exports.addUser = async ({ fastify, username, password, created_at, role_id, status }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "INSERT INTO user (username, password, created_at, role_id, status) VALUES (?, ?, ?, ?, ?)",
      [ username, password, created_at, role_id, status ]
    );

    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getUser = async ({ fastify }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query("SELECT * FROM user", []);
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getUserById = async ({ fastify, id }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query("SELECT * FROM user WHERE id = ? LIMIT 1", [id]);
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getUserByUsername = async ({ fastify, username }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query("SELECT * FROM user WHERE username=? LIMIT 1", [username]);
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.updateUser = async ({ fastify, id, username, password, updated_at }) => {
  const connection = await fastify.mysql.getConnection();

  let query = `UPDATE user SET username = ?, updated_at = ?`;
  let params = [username, updated_at];

  if (password) {
    query += `, password = ?`;
    params.push(password);
  }

  query += ` WHERE id = ?`;
  params.push(id);

  const [result] = await connection.query(query, params);
  connection.release();
  return result;
};


  exports.updatePassword = async ({ fastify, userId, password, updated_at }) => {
  const connection = await fastify.mysql.getConnection();
  try {
    const [result] = await connection.query(
      "UPDATE user SET password = ?, updated_at = ? WHERE id = ?",
      [password, updated_at, userId]
    );
    return result;
  } finally {
    connection.release();
  }
};