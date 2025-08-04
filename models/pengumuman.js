"use strict";

exports.addPengumuman = async ({
  fastify,
  judul,
  isi,
  created_at,
  created_by,
}) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "INSERT INTO pengumuman ( judul, isi, created_at, created_by) VALUES (?, ?, ?, ?)",
      [judul, isi, created_at, created_by]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getPengumuman = async ({ fastify }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query("SELECT * FROM pengumuman", []);
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getPengumumanByUserId = async ({ fastify, userId }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT * FROM pengumuman WHERE user_id = ? LIMIT 1",
      [userId]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getPengumumanById = async ({ fastify, id }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT * FROM pengumuman WHERE id = ? LIMIT 1",
      [id]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.updatePengumuman = async ({ fastify, judul, isi, id }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "UPDATE pengumuman SET judul=?, isi=? WHERE id=?",
      [judul, isi, id]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.listPengumuman = async ({ fastify, limit, page, search }) => {
  try {
    const offset = page * limit - limit;
    const connection = await fastify.mysql.getConnection();
    if (search == "") {
      const [rows, fields] = await connection.query(
        "SELECT * FROM pengumuman LIMIT ? OFFSET ?",
        [limit, offset]
      );
      connection.release();
      return rows;
    } else {
      const [rows, fields] = await connection.query(
        "SELECT * FROM pengumuman WHERE id LIKE CONCAT('%',?,'%') OR judul LIKE CONCAT('%',?,'%') LIMIT ? OFFSET ?",
        [search, search, limit, offset]
      );
      connection.release();
      return rows;
    }
  } catch (error) {
    return error;
  }
};

exports.deletePengumumanById = async ({ fastify, id }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "DELETE FROM pengumuman WHERE id = ?",
      [id]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};