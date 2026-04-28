const express = require("express");
require('dotenv').config()
const cors = require("cors")
const PORT = process.env.PORT

const cookieParser = require("cookie-parser")

const {authRouter} = require("./routes/auth")
const {userRouter} = require("./routes/users")
const {adminRouter} = require("./routes/admin")
const {productRouter} = require("./routes/products")
const { limiter, redisClient } = require('./middlewares/rateLimiting');



const {userModel} = require("./schema/db")


const app = express();

app.use(cors());
app.use(express.json());
app.use(cookieParser());

app.use("/api/auth" , authRouter)
app.use("/api/users", userRouter)
app.use("/api/admin", adminRouter)
app.use("/api/products", productRouter)

let isShuttingDown = false;
let isReady = false;

const checkDatabase = async () => {
    await userModel.findOne().limit(1).lean(); 
  return true; 
};

const checkRedis = async () => {
   await redisClient.ping();
  return true;
};


app.get("/allUsers" , async(req,res) => {

    const allUsers = await userModel.find({})

    res.json({UsersPresent : allUsers})


})

app.get("/" , (req,res)=> {
    res.send("hello ")
})

// app.get('/health', (req, res) => {
//   res.status(200).json({ status: 'healthy', timestamp: new Date().toISOString() });
// });

app.get("/health/live" , (req,res) => {

    res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  })

});



app.get("/health/ready" , async(req,res) => {
    try {
        const [dbOk , redisOk] = await Promise.all([
            checkDatabase(),
            checkRedis
        ]);


        if (dbOk && redisOk) {
            return res.status(200).json({
                status: 'ready',
                timestamp: new Date().toISOString(),
                dependencies: { database: 'ok', redis: 'ok' }
            });
        } else {
            // Critical dependency failed      
            return res.status(503).json({
                status: 'not_ready',
                reason: dbOk ? 'Redis unavailable' : 'Database unavailable',
                timestamp: new Date().toISOString()
            });
         }
        }catch(error){
            return res.status(503).json({
                status: 'error',
                message: error.message,
                timestamp: new Date().toISOString()
            });
        }
})



app.listen(PORT, () => {
    console.log(`server running on http://localhost:${PORT}` )
})