const { sql, raw } = require("../util/sqlSeguro");
/* DATA usuarios_eventos */
const db = require('../infra/database');

/* GET CAMPOS */
exports.getCampos = function(Usuario_Evento){
return [ 
			Usuario_Evento.id_empresa, 
			Usuario_Evento.id_evento, 
			Usuario_Evento.cnpj_cpf, 
			Usuario_Evento.razao, 
			Usuario_Evento.id_usuario, 
			Usuario_Evento.link, 
			Usuario_Evento.ativo, 
			Usuario_Evento.user_insert, 
			Usuario_Evento.user_update, 
 ]; 
}; 
/* CRUD GET */
exports.getUsuario_Evento = function(id_empresa,id_evento,cnpj_cpf){
	strSql = sql` select   
			   usuario_evento.id_empresa as  id_empresa  
			,  usuario_evento.id_evento as  id_evento  
			,  usuario_evento.cnpj_cpf as  cnpj_cpf  
			,  usuario_evento.razao as  razao  
			,  usuario_evento.id_usuario as  id_usuario  
			,  usuario_evento.link as  link  
			,  usuario_evento.ativo as  ativo  
			,  usuario_evento.user_insert as  user_insert  
			,  usuario_evento.user_update as  user_update  
			,  usuario.razao as  usuario_razao  
			,  usuario.cnpj_cpf as  usuario_cnpj_cpf    
 			FROM usuarios_eventos usuario_evento 	  
				 inner join usuarios usuario on usuario_evento.id_empresa = usuario.id_empresa and usuario_evento.cnpj_cpf = usuario.cnpj_cpf   
			 where usuario_evento.id_empresa = ${id_empresa} and  usuario_evento.id_evento = ${id_evento} and  usuario_evento.cnpj_cpf = '${cnpj_cpf}'  `;
	return  db.oneOrNone(strSql);
}
/* CRUD GET ALL*/
exports.getUsuarios_Eventos = function(params){
if (params) {
	where = "";
	orderby = "";
	paginacao = "";

	if(params.orderby == '') orderby = 'usuario_evento.id_empresa,usuario_evento.id_evento,usuario_evento.razao';
	if(params.orderby == '000001') orderby = 'usuario_evento.id_empresa,usuario_evento.id_evento,usuario_evento.razao';

	if (orderby != "") orderby = " order by " + orderby;
	if (params.id_empresa != null && params.id_empresa !== 0){
		if (where != "") where += " and "; 
		where += sql`usuario_evento.id_empresa = ${params.id_empresa} `;
	}
	if (params.id_evento != null && params.id_evento !== 0){
		if (where != "") where += " and "; 
		where += sql`usuario_evento.id_evento = ${params.id_evento} `;
	}
	if (params.cnpj_cpf != null && params.cnpj_cpf.trim() !== ''){
		if (where != "") where += " and ";
		if (params.sharp) { 
			 where +=  sql`usuario_evento.cnpj_cpf = '${params.cnpj_cpf}' `;
		} else 
		{
			where += sql`usuario_evento.cnpj_cpf like '%${params.cnpj_cpf.trim()}%' `;
		}
	}
	if (params.razao != null && params.razao.trim() !== ''){
		if (where != "") where += " and ";
		if (params.sharp) { 
			 where +=  sql`usuario_evento.razao = '${params.razao}' `;
		} else 
		{
			where += sql`usuario_evento.razao like '%${params.razao.trim()}%' `;
		}
	}
	if (params.id_usuario != null && params.id_usuario !== 0){
		if (where != "") where += " and "; 
		where += sql`usuario_evento.id_usuario = ${params.id_usuario} `;
	}
	if (params.ativo != null && params.ativo.trim() !== ''){
		if (where != "") where += " and ";
		if (params.sharp) { 
			 where +=  sql`usuario_evento.ativo = '${params.ativo}' `;
		} else 
		{
			where += sql`usuario_evento.ativo like '%${params.ativo.trim()}%' `;
		}
	}
	if (where != "") where = " where " + where;
	 if (params.pagina != null && params.pagina != 0) {
		paginacao = sql`limit ${params.tamPagina} offset((${params.pagina} -1) * ${params.tamPagina})`;
	}
	if (params.contador == 'S') {
		sqlStr = sql`SELECT COALESCE(COUNT(*),0) as total 
				  FROM usuarios_eventos usuario_evento   
				inner join usuarios usuario on usuario_evento.id_empresa = usuario.id_empresa and usuario_evento.cnpj_cpf = usuario.cnpj_cpf 
				  ${ raw(where)} `;
		return db.one(sqlStr);
	}  else {
		strSql = sql`select   
			   usuario_evento.id_empresa as  id_empresa  
			,  usuario_evento.id_evento as  id_evento  
			,  usuario_evento.cnpj_cpf as  cnpj_cpf  
			,  usuario_evento.razao as  razao  
			,  usuario_evento.id_usuario as  id_usuario  
			,  usuario_evento.link as  link  
			,  usuario_evento.ativo as  ativo  
			,  usuario_evento.user_insert as  user_insert  
			,  usuario_evento.user_update as  user_update  
			,  usuario.razao as  usuario_razao  
			,  usuario.cnpj_cpf as  usuario_cnpj_cpf     
			FROM usuarios_eventos usuario_evento   
				 inner join usuarios usuario on usuario_evento.id_empresa = usuario.id_empresa and usuario_evento.cnpj_cpf = usuario.cnpj_cpf   
			${raw(where)} 			${ raw(orderby)} ${ raw(paginacao)} `;
			return  db.manyOrNone(strSql);
		}	}  else {
		strSql = `select   
			   usuario_evento.id_empresa as  id_empresa  
			,  usuario_evento.id_evento as  id_evento  
			,  usuario_evento.cnpj_cpf as  cnpj_cpf  
			,  usuario_evento.razao as  razao  
			,  usuario_evento.id_usuario as  id_usuario  
			,  usuario_evento.link as  link  
			,  usuario_evento.ativo as  ativo  
			,  usuario_evento.user_insert as  user_insert  
			,  usuario_evento.user_update as  user_update  
			,  usuario.razao as  usuario_razao  
			,  usuario.cnpj_cpf as  usuario_cnpj_cpf    
			FROM usuarios_eventos usuario_evento			   
				 inner join usuarios usuario on usuario_evento.id_empresa = usuario.id_empresa and usuario_evento.cnpj_cpf = usuario.cnpj_cpf `;
		return  db.manyOrNone(strSql);
	}
}
/* CRUD - INSERT */
 exports.insertUsuario_Evento = function(usuario_evento){
	strSql = sql`insert into usuarios_eventos (
		     id_empresa 
		 ,   id_evento 
		 ,   cnpj_cpf 
		 ,   razao 
		 ,   id_usuario 
		 ,   link 
		 ,   ativo 
		 ,   user_insert 
		 ,   user_update 
		 ) 
		 values(
		     ${usuario_evento.id_empresa} 
		 ,   ${usuario_evento.id_evento} 
		 ,   '${usuario_evento.cnpj_cpf}' 
		 ,   '${usuario_evento.razao}' 
		 ,   ${usuario_evento.id_usuario} 
		 ,   '${usuario_evento.link}' 
		 ,   '${usuario_evento.ativo}' 
		 ,   ${usuario_evento.user_insert} 
		 ,   ${usuario_evento.user_update} 
		 ) 
 returning * `;
	return db.oneOrNone(strSql);
};
/* CRUD - UPDATE */
 exports.updateUsuario_Evento = function(usuario_evento){
	strSql = sql`update   usuarios_eventos set  
		     razao = '${usuario_evento.razao}' 
 		 ,   id_usuario = ${usuario_evento.id_usuario} 
 		 ,   link = '${usuario_evento.link}' 
 		 ,   ativo = '${usuario_evento.ativo}' 
 		 ,   user_insert = ${usuario_evento.user_insert} 
 		 ,   user_update = ${usuario_evento.user_update} 
 		 where id_empresa = ${usuario_evento.id_empresa} and  id_evento = ${usuario_evento.id_evento} and  cnpj_cpf = '${usuario_evento.cnpj_cpf}'  returning * `;
	return  db.oneOrNone(strSql);
}
/* CRUD - DELETE */
 exports.deleteUsuario_Evento = function(id_empresa,id_evento,cnpj_cpf){
	strSql = sql`delete from usuarios_eventos 
		 where id_empresa = ${id_empresa} and  id_evento = ${id_evento} and  cnpj_cpf = '${cnpj_cpf}'  `;
 	return  db.oneOrNone(strSql);
}


