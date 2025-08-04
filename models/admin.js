"use strict";

exports.addAdmin = async ({
  fastify,
  nip,
  nama,
  jenis_kelamin,
  alamat,
  agama,
  no_hp,
  created_at,
  created_by,
  user_id,
}) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "INSERT INTO admin (nip, nama, jenis_kelamin, alamat, agama, no_hp, created_at, created_by, user_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [
        nip,
        nama,
        jenis_kelamin,
        alamat,
        agama,
        no_hp,
        created_at,
        created_by,
        user_id,
      ]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getAdmin = async ({ fastify }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query("SELECT * FROM admin", []);
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getAdminByUserId = async ({ fastify, userId }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT * FROM admin WHERE user_id = ? LIMIT 1",
      [userId]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getAdminByNip = async ({ fastify, nip }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT * FROM admin WHERE nip = ? LIMIT 1",
      [nip]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.updateAdmin = async ({ fastify, nip, nama, jenis_kelamin, alamat, agama, no_hp, updated_at, updated_by }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "UPDATE admin SET nama=?, jenis_kelamin=?, alamat=?, agama=?, no_hp=?, updated_at=?, updated_by=? WHERE nip=?",
      [nama, jenis_kelamin, alamat, agama, no_hp, updated_at, updated_by, nip]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.listAdmin = async ({ fastify, limit, page, search }) => {
  try {
    const offset = page * limit - limit;
    const connection = await fastify.mysql.getConnection();
    if (search == "") {
      const [rows, fields] = await connection.query(
        "SELECT * FROM admin LIMIT ? OFFSET ?",
        [limit, offset]
      );
      connection.release();
      return rows;
    } else {
      const [rows, fields] = await connection.query(
        "SELECT * FROM admin WHERE nip LIKE CONCAT('%',?,'%') OR nama LIKE CONCAT('%',?,'%') LIMIT ? OFFSET ?",
        [search, search, limit, offset]
      );
      connection.release();
      return rows;
    }
  } catch (error) {
    return error;
  }
};

exports.deleteAdminByNip = async ({ fastify, nip }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "DELETE FROM admin WHERE nip = ?",
      [nip]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};