"use strict";

exports.addTanyaJawab = async ({
  fastify,
  konten,
  nama,
  materi_id,
  parent_id,
  created_at,
  created_by,
}) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "INSERT INTO tanya_jawab (konten, nama, materi_id, parent_id, created_at, created_by) VALUES (?, ?, ?, ?, ?, ?)",
      [konten, nama, materi_id, parent_id, created_at, created_by]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getTanyaJawabByMateriId = async ({ fastify, materiId }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT * FROM tanya_jawab WHERE materi_id = ? AND parent_id IS NULL",
      [materiId]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};


exports.getTanyaJawabByParentId = async ({ fastify, parentId }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT * FROM tanya_jawab WHERE parent_id = ?",
      [parentId]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};