const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const bcrypt = require("bcryptjs");
const session = require("express-session");
const path = require("path");

const app = express();
const db = new sqlite3.Database("users.db");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: "tic-secret",
  resave: false,
  saveUninitialized: false
}));

/* ---------- DB ---------- */

db.run(`
CREATE TABLE IF NOT EXISTS users(
id INTEGER PRIMARY KEY AUTOINCREMENT,
username TEXT UNIQUE,
email TEXT UNIQUE,
password TEXT
)
`);

/* ---------- ROOT ALWAYS -> welcome ---------- */

app.get("/", (req,res)=>{
  res.redirect("/welcome.html");
});

/* ---------- SIGNUP ---------- */

app.post("/signup", async (req,res)=>{

const { username, email, password } = req.body;

const hash = await bcrypt.hash(password,10);

db.run(
"INSERT INTO users(username,email,password) VALUES(?,?,?)",
[username,email,hash],
(err)=>{
if(err) return res.json({success:false,msg:"User exists"});
res.json({success:true});
});

});

/* ---------- LOGIN ---------- */

app.post("/login",(req,res)=>{

const { username, password } = req.body;

db.get(
"SELECT * FROM users WHERE username=?",
[username],
async (err,row)=>{

if(!row) return res.json({success:false,msg:"Invalid"});

const ok = await bcrypt.compare(password,row.password);
if(!ok) return res.json({success:false,msg:"Invalid"});

req.session.user = row.id;

res.json({success:true});
});
});

/* ---------- PROTECT GAME PAGE ---------- */

app.get("/index.html",(req,res)=>{

if(!req.session.user){
    return res.redirect("/login.html");
}

res.sendFile(path.join(__dirname,"public","index.html"));
});

/* ---------- STATIC (VERY IMPORTANT) ---------- */
/* index:false => direct index.html auto serve band */

app.use(express.static(path.join(__dirname,"public"),{
    index:false
}));

/* ---------- START ---------- */

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log("Server running on port", port);
});
