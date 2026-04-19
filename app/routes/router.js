var express = require("express");
var router = express.Router();
//requisição do Model uso onrigatório de chaves e nome definido no objeto
const {tarefasModel} = require("../models/tarefasModel");
const moment = require("moment");
moment.locale('pt-br');

const { body, validationResult } = require("express-validator");


router.get("/", async function (req, res) {
    res.locals.moment = moment;
    try{
        const linhas = await tarefasModel.findAll();
        res.render("pages/index", {linhasTabela:linhas});
    }catch(erro){
        console.log(erro);
    }
});


router.get("/cadastro", (req, res)=>{
    res.locals.moment = moment;
    res.render("pages/cadastro", {
        erros: null,
        tituloAba: "Cadastro de tarefa",
        tituloPagina: "Nova Tarefa",
        tarefa: { id_tarefa: 0, nome_tarefa: "", prazo_tarefa: "", situacao_tarefa: 1 }
    });
});

router.get("/alterar", async (req, res)=>{
    res.locals.moment = moment;
    //recuperar o id da queryString
    const id = req.query.id;
    try{
        const tarefa = await tarefasModel.findById(id);

        res.render("pages/cadastro",{
            erros: null,
            tituloAba:"Edição de tarefa",tituloPagina:"Alterar Tarefa",
            tarefa:tarefa[0]
        });
    }catch(erro){
        console.log(erro);
    }
});

router.get("/excluir", async (req, res) => {
    const id = req.query.id;
    try {
        const result = await tarefasModel.deleteLogico(id);
        console.log("Exclusão lógica:", result);
        res.redirect("/");
    } catch (erro) {
        console.log(erro);
    }
});



router.post("/cadastro",
    body("tarefa")
        .isLength({ min: 5, max: 45 })
        .withMessage("A tarefa deve ter entre 5 e 45 caracteres."),
    body("prazo")
        .isDate()
        .withMessage("Informe uma data válida.")
        .custom((value) => {
            const hoje = moment().startOf("day");
            const prazo = moment(value, "YYYY-MM-DD").startOf("day");
            if (prazo.isBefore(hoje)) {
                throw new Error("O prazo deve ser hoje ou uma data futura.");
            }
            return true;
        }),
    body("situacao")
        .isInt({ min: 0, max: 4 })
        .withMessage("Situação inválida. Escolha entre 0 e 4."),
    async function (req, res) {
        res.locals.moment = moment;
 
        const erros = validationResult(req);
 
        // monta o objeto tarefa para repopular o formulário
        const tarefa = {
            id_tarefa:      req.body.id,
            nome_tarefa:    req.body.tarefa,
            prazo_tarefa:   req.body.prazo,
            situacao_tarefa: req.body.situacao
        };
 
        const tituloAba    = req.body.id == 0 ? "Cadastro de tarefa" : "Edição de tarefa";
        const tituloPagina = req.body.id == 0 ? "Nova Tarefa"        : "Alterar Tarefa";
 
        if (!erros.isEmpty()) {
            console.log(erros);
            return res.render("pages/cadastro", {
               erros: erros,
        tituloAba: req.body.id == 0 ? "Cadastro de tarefa" : "Edição de tarefa",
        tituloPagina: req.body.id == 0 ? "Nova Tarefa" : "Alterar Tarefa",
        tarefa: {
            id_tarefa: req.body.id,
            nome_tarefa: req.body.tarefa,
            prazo_tarefa: req.body.prazo,
            situacao_tarefa: req.body.situacao
        }
            });
        }

    const objJson = {
        id: req.body.id,
        nome:req.body.tarefa,
        prazo:req.body.prazo,
        situacao:req.body.situacao
    }
    try{
        if(objJson.id == 0){
            var result = await tarefasModel.create(objJson);
        }else{
            var result = await tarefasModel.update(objJson);
        }
        console.log(result);
        res.redirect("/");
    }catch(erro){
        console.log(erro)
    }    
});


router.get("/teste-insert", async (req, res)=>{
    const dadosInsert =  {
            nome: "instalar o fortnite no Lab 1 Terreo",
            prazo:"2026-03-19"
            }
    try{
        const resultInsert = await tarefasModel.create(dadosInsert);
        res.send(resultInsert)    
    }catch(erro){
        console.log(erro);
    }

});


//delete físico - hard delete
router.get("/teste-delete", async (req, res) => {
    let idTarefa = 17;
    try {
        const resultDelete = await tarefasModel.deleteFisico(idTarefa);
        res.send(resultDelete);
    } catch (erro) {
        console.log(erro);
    }
});

//exercicio - teste de update -> delete lógico ou soft delete
//delete lógico - soft delete
router.get("/teste-soft-delete", async (req, res) => {
    let idTarefa = 15;
    try {
        const resultUpdate = await tarefasModel.deleteLogico(idTarefa);
        res.send(resultUpdate);
    } catch (erro) {
        console.log(erro);
    }
});





module.exports = router;