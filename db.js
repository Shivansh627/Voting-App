const {Client} = require("pg");

const client=new Client({
  user:"postgres",
  host:"localhost",
  port:5432,
  password:"1234",
  database:"voting"
})

client.connect();
module.exports=client;