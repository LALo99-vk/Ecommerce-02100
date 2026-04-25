const express = require("express");
require('dotenv').config()
const cors = require("cors")
const PORT = process.env.PORT

const cookieParser = require("cookie-parser")

const {authRouter} = require("./routes/auth")
const {userRouter} = require("./routes/users")
const {adminRouter} = require("./routes/admin")
const {productRouter} = require("./routes/products")



const {userModel} = require("./schema/db")


const app = express();

app.use(cors());
app.use(express.json());
app.use(cookieParser());

app.use("/api/auth" , authRouter)
app.use("/api/users", userRouter)
app.use("/api/admin", adminRouter)
app.use("/api/products", productRouter)



app.get("/allUsers" , async(req,res) => {

    const allUsers = await userModel.find({})

    res.json({UsersPresent : allUsers})


})

app.get("/" , (req,res)=> {
    res.send("hello ")
})


app.listen(PORT, () => {
    console.log(`server running on http://localhost:${PORT}` )
})