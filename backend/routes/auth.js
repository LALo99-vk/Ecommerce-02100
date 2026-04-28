const express = require("express")

const {userModel} = require("../schema/db")
const {adminModel} = require("../schema/db")

const {limiter} = require("../middlewares/rateLimiting")


const {userMiddleware} = require("../middlewares/authentication")

const bcrypt = require('bcrypt');
const {z} = require("zod")

const jwt  = require("jsonwebtoken")
const JWT_SECRET_USER =  process.env.JWT_SECRET_USER
const JWT_SECRET_ADMIN = process.env.JWT_SECRET_ADMIN
const JWT_SECRET_RECOVERY = process.env.JWT_SECRET_RECOVERY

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
   

    await userModel.create({
        email : email,
        password : HashedPassword,
        firstName : firstName,
        lastName : lastName,
        contactNumber : contactNumber
    })
    res.status(200).send("YOU ARE REGISTERED SUCCESFULLY ")
}catch(err){

    console.log(err); 
    res.status(500).json({ error: err.message });
}

})


authRouter.post("/login" , /*limiter */ async(req,res) => {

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


authRouter.post("/forgot-password", async(req,res) => {

    const {email} = req.body;
    try{
    const userExist = await userModel.findOne({
        email : email
    })

    if(!userExist){
        return res.status(400).json({message : "sorry you arent registered "})
    }

    const resetToken = jwt.sign({
        id : userExist._id,
        email : userExist.email,
        name : userExist.firstName
    },JWT_SECRET_RECOVERY , { expiresIn: "30m" });

    res.status(200).json({message : ` heres your token ${resetToken}`})
}catch(err) {
    console.log(err); 
    res.status(500).json({ error: err.message });
    
}


})


authRouter.post("/reset-password", async(req,res) => {

    const {token , newpassword } = req.body;
    console.log(token)
 

    const tokenValidn = jwt.verify(token , JWT_SECRET_RECOVERY)

    const {id , email , name } =  tokenValidn
    console.log(id)
    console.log(email)


    const userExist = await userModel.findById(id)

    if(!userExist || userExist.email != email){
        return res.status(400).json({message : "INVALID TOKEN "})
    }
    
    const NewHashedPassword =  await bcrypt.hash(newpassword , 5)
    await userModel.findByIdAndUpdate(id,{password : NewHashedPassword})

    res.json({ message: "Password reset successfully" });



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
    console.log(err); 
    res.status(500).json({ error: err.message });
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