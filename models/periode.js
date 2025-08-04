"use strict";

exports.addPeriode = async ({ fastify, semester, tahun }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "INSERT INTO periode (semester, tahun) VALUES (?, ?)",
      [semester, tahun]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getLastPeriode = async ({ fastify }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT * FROM periode ORDER BY id_periode DESC LIMIT 1",
      []
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.listPeriode = async ({ fastify, limit, page, search }) => {
  try {
    const offset = page * limit - limit;
    const connection = await fastify.mysql.getConnection();
    if (search == "") {
      const [rows, fields] = await connection.query(
        "SELECT * FROM periode LIMIT ? OFFSET ?",
        [limit, offset]
      );
      connection.release();
      return rows;
    } else {
      const [rows, fields] = await connection.query(
        "SELECT * FROM periode WHERE semester LIKE CONCAT('%',?,'%') OR tahun LIKE CONCAT('%',?,'%') LIMIT ? OFFSET ?",
        [search, search, limit, offset]
      );
      connection.release();
      return rows;
    }
  } catch (error) {
    return error;
  }
};

exports.listPeriodeByKelas = async ({ fastify, limit, page, search }) => {
  try {
    const offset = page * limit - limit;
    const connection = await fastify.mysql.getConnection();

    let rows;

    if (search == "") {
      [rows] = await connection.query(
        `SELECT DISTINCT periode.*
         FROM periode 
         JOIN matapelajaran ON matapelajaran.id_periode = periode.id_periode
         WHERE periode.semester = 'ganjil'
         LIMIT ? OFFSET ?`,
        [limit, offset]
      );
    } else {
      [rows] = await connection.query(
        `SELECT DISTINCT periode.*
         FROM periode 
         JOIN kelas  ON kelas.id_periode = periode.id_periode
         WHERE periode.semester LIKE CONCAT('%', ?, '%') 
            OR periode.tahun LIKE CONCAT('%', ?, '%')
         LIMIT ? OFFSET ?`,
        [search, search, limit, offset]
      );
    }

    connection.release();
    return rows;
  } catch (error) {
    console.error("❌ Error listPeriodeByKelas:", error);
    return [];
  }
};

exports.getListTahun = async ({ fastify }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT DISTINCT (tahun) as tahun from periode",
      []
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};
