"use strict";

exports.addGuru = async ({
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
      "INSERT INTO guru (nip, nama, jenis_kelamin, alamat, agama, no_hp, created_at, created_by, user_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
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

exports.getGuru = async ({ fastify }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [ rows, fields] = await connection.query("SELECT * FROM guru", []);
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getGuruByUserId = async ({ fastify, userId }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [ rows, fields] = await connection.query("SELECT * FROM guru WHERE user_id = ? LIMIT 1", [userId]);
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.updateGuru = async ({ fastify, nip, nama, jenis_kelamin, alamat, agama, no_hp, updated_at, updated_by }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "UPDATE guru SET nama=?, jenis_kelamin=?, alamat=?, agama=?, no_hp=?, updated_at=?, updated_by=? WHERE nip=?",
      [nama, jenis_kelamin, alamat, agama, no_hp, updated_at, updated_by, nip]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getGuruByUserId = async ({ fastify, userId }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT * FROM guru WHERE user_id = ? LIMIT 1",
      [userId]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getGuruByNip = async ({ fastify, nip }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT * FROM guru WHERE nip = ? LIMIT 1",
      [nip]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

  exports.listGuru = async ({ fastify, limit, page, search }) => {
  try {
    const offset = page * limit - limit;
    const connection = await fastify.mysql.getConnection();
    if (search == "") {
      const [rows, fields] = await connection.query(
        "SELECT * FROM guru LIMIT ? OFFSET ?",
        [limit, offset]
      );
      connection.release();
      return rows;
    } else {
      const [rows, fields] = await connection.query(
        "SELECT * FROM guru WHERE nip LIKE CONCAT('%',?,'%') OR nama LIKE CONCAT('%',?,'%') LIMIT ? OFFSET ?",
        [search, search, limit, offset]
      );
      connection.release();
      return rows;
    }
  } catch (error) {
    return error;
  }
};

exports.deleteGuruByNip = async ({ fastify, nip }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "DELETE FROM guru WHERE nip = ?",
      [nip]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};
