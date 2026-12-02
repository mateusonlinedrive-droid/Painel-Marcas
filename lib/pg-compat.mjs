// A small adapter retaining the existing repository's parameterized statements.
// Statements are authored by the server; callers cannot submit SQL through the API.
export function createDatabase(sql){
 class Statement{
  constructor(query,params=[]){this.query=query;this.params=params;}
  bind(...params){return new Statement(this.query,params);}
  compile(previousChanges=0){let query=this.query,params=[...this.params];if(/changes\(\)/i.test(query)){query=query.replace(/changes\(\)/gi,'?');params.push(previousChanges);}let i=0;query=query.replace(/\?/g,()=>'$'+(++i));if(i!==params.length)throw Error('Quantidade de parâmetros SQL inválida.');return {query,params};}
  async first(){const {query,params}=this.compile();const rows=await sql.unsafe(query,params);return rows[0]||null;}
  async all(){const {query,params}=this.compile();return {results:Array.from(await sql.unsafe(query,params))};}
 }
 return {prepare:query=>new Statement(query),async batch(statements){return sql.begin(async tx=>{const out=[];let previousChanges=0;for(const statement of statements){const {query,params}=statement.compile(previousChanges);const result=await tx.unsafe(query,params);previousChanges=Number(result.count??result.length??0);out.push({success:true,meta:{changes:previousChanges},results:Array.from(result)});}return out;});}};
}
