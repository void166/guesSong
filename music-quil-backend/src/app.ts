import express from 'express';
import cors from 'cors';
import gameRoutes from './routes/game.routes';

const app =express();

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));

app.use(express.json());


app.get("/",(req,res)=>{
    res.send("music quiz api is running");
    console.log("sda yma")
})

app.use('/api', gameRoutes);


app.listen(4000, ()=>{
    console.log(`server running on http://localhost:${4000}`);
});

export default app;