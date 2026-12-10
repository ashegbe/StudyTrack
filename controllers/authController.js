const bcrypt = require('bcryptjs');
const User = require('../models/userModel');
const sessionCall = (session,method) => new Promise((resolve,reject)=>session[method](err=>err?reject(err):resolve()));

async function signIn(req,user) {
await sessionCall(req.session,'regenerate');
req.session.user={id:user.id,username:user.username,email:user.email};
 await sessionCall(req.session,'save');
 return req.session.user;
}

function credentials(body) {
 const email=typeof body?.email==='string'?body.email.trim().toLowerCase():'';
 const password=typeof body?.password==='string'?body.password:'';
 return {email,password};
}

exports.register=async(req,res)=>{
 const {email,password}=credentials(req.body);
 const username=typeof req.body?.username==='string'?req.body.username.trim():'';
 if(!username||username.length>80||email.length>254||!/^\S+@\S+\.\S+$/.test(email)||password.length<8||Buffer.byteLength(password)>72) return res.status(400).json({error:'Enter a name, valid email, and password of at least 8 characters (maximum 72 bytes).'});
 try {
 const user=await User.create(username,email,await bcrypt.hash(password,12));
 res.status(201).json(await signIn(req,user));
 } catch(err){if(err.code==='23505') return res.status(409).json({error:'Email already registered.'});throw err;}
};

exports.login=async(req,res)=>{
 const {email,password}=credentials(req.body);
 if(!email||!password||Buffer.byteLength(password)>72) return res.status(400).json({error:'Enter valid credentials.'});
 const user=await User.findByEmail(email);
 if(!user||!await bcrypt.compare(password,user.password_hash)) return res.status(401).json({error:'Incorrect email or password.'});
 res.json(await signIn(req,user));
};

exports.me=(req,res)=>res.json(req.session.user);

exports.logout=async(req,res)=>{await sessionCall(req.session,'destroy');res.clearCookie('studytrack.sid',{path:'/'});res.json({message:'Logged out.'});};
