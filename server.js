import express from 'express';
import cors from 'cors';
import { generate } from './chatBot.js';
const app = express()
const port = 3003

app.use(cors())
app.use(express.json())

app.get('/', (req, res) => {
  res.send('Welcome to ChatDPT!')
})

app.post('/chat', async (req,res)=>{
    const {message} = req.body
    console.log('Message', message);
    

    const result = await generate(message);
    res.json({message: result})
})

app.listen(port, () => {
  console.log(`Server is running on port: ${port}`)
})