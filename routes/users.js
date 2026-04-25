const express = require("express")

const userRouter = express.Router()
const {userModel} = require("../schema/db")
const {addressModel} = require("../schema/db")
const {productModel} = require("../schema/db")
const {categoryModel} = require("../schema/db")
const {cartModel} = require("../schema/db")

const {userMiddleware} = require("../middlewares/authentication")

const {limiter} = require("../middlewares/rateLimiting")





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


/// all the add to cart get cart delete cart enpoints start from here for user
userRouter.post("/cart", userMiddleware , async(req,res) => {

    const userId = req.user.userID

    const {productId , quantity = 1 } = req.body;

    try {

    const productExist = await productModel.findById({
        _id : productId
    })
    if(!productExist){
        res.status(404).json({message : "No product found try other product"})
    }



    let cartExist = await cartModel.findOne({
        userID :  userId
    })

    if(!cartExist){
        cartExist = new cartModel({
            userID : userId,
            items : []
        })
    }

    let existingItem = cartExist.items.find(
        item => item.productId.toString() === productId
    )

    if(existingItem) {
        existingItem.quantity += quantity;
    }else {
        console.log("Pushing new item"); // debug code 
        cartExist.items.push({
            productId,
            quantity
        });
    }

    await cartExist.save();

    res.status(200).json({
      message: "Product added to cart",
    });
}catch (err) {
    res.status(500).json({ error: err.message });
  }
})

userRouter.get("/cart" , userMiddleware ,async (req,res) => {

    const userId = req.user.userID

    const cartDetails = await cartModel.find({
        userID : userId
    }).populate("items.productId");

    res.json({cartDetails})

} )


userRouter.delete("/cart/:id" , userMiddleware , async (req,res) => {

    const userID  = req.user.userID;

    const productId = req.params.id

    const {quantity} = req.body;

try{
    const userHasProductInCart = await cartModel.findOne({
        userID : userID
    })

    if (!userHasProductInCart) {
            return res.status(404).json({ message: "Cart not found" });
    }
        let foundProduct =  userHasProductInCart.items.find(
            item => item.productId.toString() === productId
        )
        console.log(foundProduct)


        if (!foundProduct) {
            return res.status(404).json({ message: "Product not in cart" });
        }

        const  qty = foundProduct.quantity -= quantity;

        if (foundProduct.quantity <= 0) {
            userHasProductInCart.items = userHasProductInCart.items.filter(
                i => i.productId.toString() !== productId
            );
        }
        console.log(qty)
    
    await userHasProductInCart.save();



    res.status(200).json({message : "succefully delted"})
}catch(err){
    res.status(403).json({error: err})
}

})


userRouter.delete("/cart" , userMiddleware , async (req,res) => {
    const userID = req.user.userID;

    const deleteCart = await cartModel.deleteMany({
        userID : userID
    })

    res.status(200).json({message : "deleted all "})
})







module.exports = ({
    userRouter : userRouter
})