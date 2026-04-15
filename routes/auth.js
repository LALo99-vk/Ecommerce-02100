const express = require("express")

const {userModel} = require("../schema/db")
const {adminModel} = require("../schema/db")

const {userMiddleware} = require("../middlewares/authentication")

const bcrypt = require('bcrypt');
const {z} = require("zod")

const jwt  = require("jsonwebtoken")
const JWT_SECRET_USER =  process.env.JWT_SECRET_USER
const JWT_SECRET_ADMIN = process.env.JWT_SECRET_ADMIN

const cookieParser = require("cookie-parser")

const authRouter = express.Router()

authRouter.use(cookieParser());
authRouter.use(express.json());


const passwordvalidation = z.string()
    .min(8, "passwords must be atleast 8 characters")
    .refine((val) => /[A-Z]/.test(val),{
    message : "must contain uppercase letter"
    })
    .refine((val) => /[a-z]/.test(val), {
    message: "Must contain lowercase letter",
    })
    .refine((val) => /[0-9]/.test(val), {
    message: "Must contain a number",
    })
    .refine((val) => /[!@#$%^&*]/.test(val), {
    message: "Must contain special character",
    }
);

authRouter.post("/register" , async (req,res) => {
    
    
    const { email, password , firstName , lastName , contactNumber} = req.body

    const requestBody = z.object({
        email : z.string().min(3).max(100),
        password : passwordvalidation,
        firstName : z.string().min(3).max(20),
        lastName : z.string().min(3).max(20),

    })

    const parsedData = requestBody.safeParse(req.body)

     if(!parsedData.success){
        return res.json({
            message : "incorrect format",
            error : parsedData.error
        })
    }


    try {

    const HashedPassword =  await bcrypt.hash(password , 5)
    console.log(HashedPassword)

    await userModel.create({
        email : email,
        password : HashedPassword,
        firstName : firstName,
        lastName : lastName,
        contactNumber : contactNumber
    })
    res.status(200).send("YOU ARE REGISTERED SUCCESFULLY ")
}catch(err){
    res.status(403).json({message : "error signing u up "})
}

})


authRouter.post("/login" , async(req,res) => {

    const {email , password } = req.body

    const findUser = await userModel.findOne({
        email : email
    })

    if(!findUser){
        return res.status(403).send("could not find you register again")
    }

    const passwordCompare = await bcrypt.compare(password , findUser.password)

    if(passwordCompare){
        const token = jwt.sign({
            userID : findUser._id ,
            email : findUser.email,
        },JWT_SECRET_USER,
        {expiresIn : '7d'}
    );

    res.cookie('token' , token ,{
        httpOnly : true,
        secure : true,
        maxAge: 7 * 24 * 60 * 60 * 1000
    });
    res.json({message : "login succesfull"})
        
    }else{
        res.status(401).json({message : "invalid credential"})
    }

});

authRouter.post("/logout",(req,res) => {
    res.clearCookie('token' ,{
        httpOnly: true,
        secure: true,
    })

    res.json({message : "logout succefull "})

})

authRouter.post("/verify" , userMiddleware, async(req,res) => {

    const UserInfo = req.userId

    const userDetails = await userModel.findById({
        _id : UserInfo.userID
    })


    res.json({UserInfo : userDetails})

})


authRouter.post("/forgot-password", (req,res) => {


})


authRouter.post("/reset-password", (req,res) => {

})


// admin authenitcation 
authRouter.post("/admin/signup" , async (req,res) => {
    
    const { email, password , firstName ,contactNumber} = req.body

    const requestBody = z.object({
        email : z.string().min(3).max(100),
        password : passwordvalidation,
        firstName : z.string().min(3).max(20),
        contactNumber : z.string().min(3).max(20),

    })

    const parsedData = requestBody.safeParse(req.body)

     if(!parsedData.success){
        return res.json({
            message : "Incorrect Format",
            error : parsedData.error
        })
    }


    try {

    const HashedPassword =  await bcrypt.hash(password , 5)
    console.log(HashedPassword)

    await adminModel.create({
        email : email,
        password : HashedPassword,
        firstName : firstName,
        contactNumber : contactNumber
    })
    res.status(200).send("YOU ARE REGISTERED SUCCESFULLY AS AN ADMIN")
}catch(err){
    res.status(403).json({message : "CAN'T REGISTER U IN AS ADMIN"})
}

})


authRouter.post("/admin/login" , async(req,res) => {

    const {email , password } = req.body

    const findadmin = await adminModel.findOne({
        email : email
    })

    if(!findadmin){
        return res.status(403).
        json({Warning : "YOU ARE NOT An ADMIN,ASK THE OWNER TO GIVE YOU SPECAIL ACCESS"})
    }

    const passwordCompare = await bcrypt.compare(password , findadmin.password)

    if(passwordCompare){
        const token = jwt.sign({
            userID : findadmin._id ,
            email : findadmin.email,
        },JWT_SECRET_ADMIN,
        {expiresIn : '7d'}
    );

    res.cookie('token4admin' , token ,{
        httpOnly : true,
        secure : true,
        maxAge: 7 * 24 * 60 * 60 * 1000
    });
    res.json({message : "login succesfull"})
        
    }else{
        res.status(401).json({message : "invalid credential"})
    }

});








//always forget the s in exports so deont forget it 
module.exports = {
    authRouter : authRouter
}