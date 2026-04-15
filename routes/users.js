const express = require("express")

const userRouter = express.Router()
const {userModel} = require("../schema/db")
const {addressModel} = require("../schema/db")
const {productModel} = require("../schema/db")
const {categoryModel} = require("../schema/db")


userRouter.get("/oneuser/:id" , async(req,res) => {

    const id = req.params.id

    const oneUser = await userModel.findById({
        _id : id
    })

    res.status(200).json({user : oneUser})
})

userRouter.get("/alluser" , async(req,res) => {

    const alluser = await userModel.find({})

    res.status(200).json({Alluser : alluser})
})

userRouter.post("/address/:id" , async(req,res) => {

    try{

        const id = req.params.id;

        const {street , city ,state,pincode,country} = req.body;

        const newAddress = await addressModel.create({
            userID : id,
            street : street,
            city : city,
            state: state,
            pinocode : pincode,
            country : country 
        })

        res.status(200).json({message : "Address added succesfully for you" , address : newAddress})
    }catch(error){
        res.status(500).json({ message: 'Error', error: error.message });
    }
})

userRouter.get("/address/:id" , async(req,res) => {


    const id = req.params.id;

   const address = await addressModel.findOne({
    userID: id 
}).populate('userID');

    res.json({userAddress : address})


})





module.exports = ({
    userRouter : userRouter
})