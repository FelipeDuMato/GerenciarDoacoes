const db = require("../config/database");
const Doacao = require("../models/doacao");

class DoacaoRepository {
    async findAll() {
        try {
            const [rows] = await db.execute("SELECT * FROM doacoes")
            return rows.map(rows => new Doacao(rows));
        } catch (error) {
            throw new Error(`Erro ao buscar doação: ${error.message}`);
        }
    }

    async findById(id) {
        try {
            const [rows] = await db.execute("SELECT * FROM doacoes WHERE id = ?", [id]);
            if (rows.length === 0) return null;
            return new Doacao(rows[0])
        } catch (error) {
            throw new Error(`Erro ao buscar doação: ${error.message}`);
        }
    }

    async findByFiltred(tipo = "todos", data="todos", destinatario = "todos", busca = "") {
        try {
            let where = []
            if (tipo !== "todos") {
                where.push(`tipo = "${tipo}"`);
            }

            if (data !== "todos") {
                if (data === "hoje") {
                    where.push(`DATE(data) = CURDATE()`);
                } else if (data === "semana") {
                    where.push(`YEARWEEK(data, 1) = YEARWEEK(CURDATE(), 1)`);
                } else if (data === "mes") {
                    where.push(`YEAR(data) = YEAR(CURDATE()) AND MONTH(data) = MONTH(CURDATE())`);
                } else if(data === "ano") {
                    where.push(`YEAR(data) = YEAR(CURDATE())`);
                }
            }

            if (destinatario !== "todos") {
                if (destinatario === "instituicao") {
                    where.push(`LOWER(destinatario) LIKE "%instituição%"`)
                } else if (destinatario === "idosos") {
                    where.push(`LOWER(destinatario) LIKE "quarto"`)
                }
            }

            if (busca !== "") {
                where.push(`
                    (
                    LOWER(item) LIKE "%${busca}%" OR
                    REPLACE(valorquantidade, ".", ",") LIKE "%${busca}%" OR
                    LOWER(destinatario) LIKE "%${busca}%" OR
                    LOWER(doador) LIKE "%${busca}%" OR 
                    telefone LIKE "%${busca}%" OR
                    LOWER(evento) LIKE "%${busca}%" OR
                    LOWER(obs) LIKE "%${busca}%"
                )`)
            }
            const [rows] = await db.execute(`SELECT * FROM doacoes ${where.length > 0 ? " WHERE " + where.join(" AND ") : ""}`)
            return rows.map(rows => new Doacao(rows));
        } catch (error) {
            throw new Error("Erro ao filtrar doações: " + error.message)
        }
    }

    async create(doacaoData) {
        try {
            const { data, item, tipo, valorQuantidade, destinatario, doador, telefone, evento, obs } = doacaoData;
            const [result] = await db.execute("INSERT INTO doacoes (data, item, tipo, valorquantidade, destinatario, doador, telefone, evento, obs) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)", [data, item, tipo, valorQuantidade, destinatario, doador, telefone, evento, obs]);
            return await this.findById(result.insertId)
        } catch (error) {
            throw new Error(`Erro ao gravar doação: ${error.message}`);
        }
    }

    async update(id, doacaoData) {
        try {
            const {data, item,  tipo, valorQuantidade, destinatario, doador, telefone, evento, obs} = doacaoData;
            await db.execute("UPDATE doacoes SET data = ?, item = ?, tipo = ?, valorquantidade = ?, destinatario = ?, doador = ?, telefone = ?, evento = ?, obs = ? WHERE id = ?", [data, item,  tipo, valorQuantidade, destinatario, doador, telefone, evento, obs, id]);

            return await this.findById(id);
        } catch (error) {
            throw new Error(`Erro ao atualizar doação: ${error.message}`);
        }
    }

    async delete(id) {
        try {
            const [result] = await db.execute(`DELETE FROM doacoes WHERE id = ?`, [id]);
            return result.affectedRows>0
        } catch (error) {
            throw new Error(`Erro ao deletar doação: ${error.message}`);
        }
    }
}

module.exports = new DoacaoRepository();