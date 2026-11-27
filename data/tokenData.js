const { sql, raw } = require("../util/sqlSeguro");
/* DATA tokens */
const db = require("../infra/database");

/* GET CAMPOS */
exports.getCampos = function(Token) {
    return [
        Token.id_empresa,
        Token.token,
        Token.tipo,
        Token.validade,
        Token.id_usuario,
        Token.status,
        Token.user_insert,
        Token.user_update,
    ];
};
/* CRUD GET */
exports.getToken = function(id_empresa, id_usuario, token, tipo) {
    strSql = ` select   
			   token.id_empresa as  id_empresa  
			,  token.token as  token  
			,  token.tipo as  tipo  
			, to_char(token.validade, 'YYYY-MM-DD HH24:MI GMT-0300') as validade  
			,  token.id_usuario as  id_usuario  
			,  token.status as  status  
			,  token.user_insert as  user_insert  
			,  token.user_update as  user_update    
 			FROM tokens token 	     
			 where token.id_empresa = $1 and  token.token = $2 and  token.tipo = $3 and  token.id_usuario = $4 `;
    return db.oneOrNone(strSql, [id_empresa, String(token), String(tipo), id_usuario]);
};

/* CRUD - INSERT */
exports.insertToken = function(token) {
    const query = `
	INSERT INTO tokens (
		id_empresa, token, tipo, validade, id_usuario, status, user_insert, user_update
	) VALUES (
		$1, $2, $3, $4, $5, $6, $7, $8
	) RETURNING *;
	`;

    const values = [
        token.id_empresa,
        token.token,
        token.tipo,
        token.validade,
        token.id_usuario,
        token.status,
        token.user_insert,
        token.user_update,
    ];
    return db.oneOrNone(query, values);
};

/* CRUD - UPDATE */
exports.updateToken = function(token) {
    strSql = sql`update   tokens set  
		     validade = '${token.validade}' 
 		 ,   status = ${token.status} 
 		 ,   user_insert = ${token.user_insert} 
 		 ,   user_update = ${token.user_update} 
 		 where id_empresa = ${token.id_empresa} and  token = '${token.token}' and  tipo = '${token.tipo}' and  id_usuario = ${token.id_usuario}  returning * `;
    return db.oneOrNone(strSql);
};
/* CRUD - DELETE */
exports.deleteToken = function(id_empresa, token, tipo, id_usuario) {
    return db.oneOrNone("delete from tokens where id_empresa = $1 and token = $2 and tipo = $3 and id_usuario = $4", [id_empresa, String(token), String(tipo), id_usuario]);
};

exports.deleteTokenByUser = function(id_empresa, id_usuario) {
    return db.any("DELETE FROM tokens WHERE id_empresa = $1 AND id_usuario = $2 RETURNING *", [id_empresa, id_usuario]);
};

exports.getTokenOnly = function(id_empresa, token) {
    return db.oneOrNone("SELECT * FROM tokens WHERE id_empresa = $1 AND token = $2", [id_empresa, String(token)]);
};

/* CRUD GET ALL*/
exports.getTokens = function(params) {
    if (params) {
        where = "";
        orderby = "";
        paginacao = "";

        if (params.orderby == "")
            orderby = "token.id_empresa,token.id_usuario,token.token,token.tipo";
        if (params.orderby == "0001")
            orderby = "token.id_empresa,token.id_usuario,token.token,token.tipo";

        if (orderby != "") orderby = " order by " + orderby;
        if (params.id_empresa != null && params.id_empresa !== 0) {
            if (where != "") where += " and ";
            where += sql`token.id_empresa = ${params.id_empresa} `;
        }
        if (params.id_usuario != null && params.id_usuario !== 0) {
            if (where != "") where += " and ";
            where += sql`token.id_usuario = ${params.id_usuario} `;
        }
        if (params.token != null && params.token.trim() !== "") {
            if (where != "") where += " and ";
            if (params.sharp) {
                where += sql`token.token = '${params.token}' `;
            } else {
                where += sql`token.token like '%${params.token.trim()}%' `;
            }
        }
        if (params.tipo != null && params.tipo.trim() !== "") {
            if (where != "") where += " and ";
            if (params.sharp) {
                where += sql`token.tipo = '${params.tipo}' `;
            } else {
                where += sql`token.tipo like '%${params.tipo.trim()}%' `;
            }
        }
        if (where != "") where = " where " + where;
        if (params.contador == "S") {
            sqlStr = sql`SELECT COALESCE(COUNT(*),0) as total 
				  FROM tokens token      
				  ${raw(where)} `;
            return db.one(sqlStr);
        } else {
            strSql = sql`select   
			   token.id_empresa as  id_empresa  
			,  token.id_usuario as  id_usuario  
			,  token.token as  token  
			,  token.tipo as  tipo  
			, to_char(token.validade, 'YYYY-MM-DD HH24:MI GMT-0300') as validade  
			,  token.status as  status  
			,  token.user_insert as  user_insert  
			,  token.user_update as  user_update     
			FROM tokens token      
			${raw(where)} 			${raw(orderby)} ${raw(paginacao)} `;
            return db.manyOrNone(strSql);
        }
    } else {
        strSql = `select   
			   token.id_empresa as  id_empresa  
			,  token.id_usuario as  id_usuario  
			,  token.token as  token  
			,  token.tipo as  tipo  
			, to_char(token.validade, 'YYYY-MM-DD HH24:MI GMT-0300') as validade  
			,  token.status as  status  
			,  token.user_insert as  user_insert  
			,  token.user_update as  user_update    
			FROM tokens token			     `;
        return db.manyOrNone(strSql);
    }
};

exports.getTokenOnly = function(id_empresa, token) {
    return db.oneOrNone("SELECT * FROM tokens WHERE id_empresa = $1 AND token = $2", [id_empresa, String(token)]);
};