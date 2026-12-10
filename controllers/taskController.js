const Task=require('../models/taskModel');
function validate(body){

const title=typeof body?.title==='string'?body.title.trim():'';

const course=typeof body?.course==='string'?body.course.trim():''

 const due_date=body?.due_date===''||body?.due_date==null?null:body.due_date;

 const completed=body?.completed??false;

 if(!title||title.length>160||course.length>80||typeof completed!=='boolean') return null;

 if(due_date!==null){if(typeof due_date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(due_date)||due_date.startsWith('0000'))return null;const d=new Date(due_date+'T00:00:00Z');if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==due_date)return null;}
 return {title,course,due_date,completed};
}

function idOf(req){const id=Number(req.params.id);return Number.isInteger(id)&&id>0&&id<=2147483647?id:null;}

exports.list=async(req,res)=>res.json(await Task.list(req.session.user.id));

exports.create=async(req,res)=>{const t=validate(req.body);if(!t)return res.status(400).json({error:'Invalid assignment details.'});res.status(201).json(await Task.create(req.session.user.id,t));};

exports.update=async(req,res)=>{const id=idOf(req),t=validate(req.body);if(!id||!t)return res.status(400).json({error:'Invalid assignment ID or details.'});const task=await Task.update(req.session.user.id,id,t);if(!task)return res.status(404).json({error:'Assignment not found.'});res.json(task);};

exports.remove=async(req,res)=>{const id=idOf(req);if(!id)return res.status(400).json({error:'Invalid assignment ID.'});if(!await Task.remove(req.session.user.id,id))return res.status(404).json({error:'Assignment not found.'});res.status(204).end();};

exports.validate=validate;
