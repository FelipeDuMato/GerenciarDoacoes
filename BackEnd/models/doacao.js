class Doacao {
    constructor(data) {
        this.id = data.id || null;
        this.data = data.data;
        this.item = data.item;
        this.tipo = data.tipo;
        this.valorQuantidade = data.valorquantidade;
        this.destinatario = data.destinatario;
        this.doador = data.doador || null;
        this.telefone = data.telefone || null;
        this.evento = data.evento || null;
        this.obs = data.obs || null;
    }

    //Validações
    validate() {
        const errors = [];

        if (!this.data || this.data.trim().length === 0) {
            errors.push("Data é obrigatória!")
        }
        if (!this.valorQuantidade || this.valorQuantidade <= 0) {
            errors.push("Valor/Quantidade tem que ser maior que zero!");
        }
        if (!this.destinatario || this.destinatario.trim().length === 0) {
            errors.push("Destinatário é obrigatório!");
        }
        if (!this.item || this.item.trim().length===0) {
            errors.push("Item é obrigatório!")
        }

        const validTipo = ["dinheiro", "alimento", "outros"]

        if (!validTipo.includes(this.tipo)) {
            errors.push("Tipo de doação inválida!");
        }

        return errors;
    }

    toJSON() {
        return {
            id: this.id,
            data: this.data,
            item: this.item,
            tipo: this.tipo,
            valorQuantidade: this.valorQuantidade,
            destinatario: this.destinatario,
            doador: this.doador,
            telefone: this.telefone,
            evento: this.evento,
            obs: this.obs
        }
    }
}
module.exports = Doacao