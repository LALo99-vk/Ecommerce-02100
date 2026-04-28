const express = require("express")

const adminRouter = express.Router()
const {adminModel} = require("../schema/db")
const {productModel} = require("../schema/db")
const {categoryModel} = require("../schema/db")

const {adminMiddleware} = require("../middlewares/authentication")


adminRouter.post("/products", adminMiddleware , async (req,res) => {

    const {name ,description , imageUrl ,price , category} = req.body

    try{

    const categoryExist = await categoryModel.findById(category)

    if(!categoryExist){
        res.status(403).json({message : "We could'nt find the given category"})
    }

    await productModel.create({
        name : name ,
        description : description,
        imageUrl : imageUrl,
        price : price,
        category : category
    })

    res.status(200).json({message : "you have succesfully created a new product"})
}catch(err){
    res.status(404).json({error : err})
}

})

adminRouter.post("/category", adminMiddleware , async(req,res) => {

    const {name ,description} = req.body
  try{
    await categoryModel.create({
        name : name,
        description : description,
    })

    res.status(200).json({message : "YOU HAVE CREATED A NEW CATEGORY "})

}catch(err) {
    res.status(404).json({Error : err})
}

})

adminRouter.delete("/products/:id", adminMiddleware , async(req,res) => {

    const productId = req.params.id
     
    try{
    await productModel.deleteOne({
        _id : productId
    })
    res.status(200).json({message : "SUCCESFULLY DELETED"})
}catch(err){
    res.status(404).json({message :  err})
}


})

adminRouter.put("/products/:id" , adminMiddleware , async(req,res) => {
    
    const productId = req.params.id;
try {
    const {name , description , price , imageUrl ,category} = req.body;

    const productUpdate = await productModel.findByIdAndUpdate(productId,{
        name : name ,
        description : description,
        price : price,
        imageUrl : imageUrl,
        category : category,
        new: true 

    })

    if(productUpdate){
        return res.status(200).json({message : "upated the product details succesfully"})
    }
}
catch(err){
    res.status(404).json({error : err})

}


})

module.exports = {
    adminRouter : adminRouter
}


