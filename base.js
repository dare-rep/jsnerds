import fs from 'fs';
import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors())
app.use(express.json())

app.get('/level' , (req,res) =>{
  
try{
  const level = req.query.lvl;
  const struct = JSON.parse(fs.readFileSync('lessons.json' , 'utf8'));
  console.log(struct[0].level)
   const matchedLevel = struct.find(lvl => lvl.level === Number(level));
   console.log(matchedLevel)
   if(!matchedLevel) throw new Error('not found');
   matchedLevel.len = struct.length;
   res.json(matchedLevel)
}catch(err){
  console.log(err)
}

})

app.listen(3000, () =>{
  console.log('server is listening on 3000')
})