const express = require("express")


const {productModel} = require("../schema/db")
const {categoryModel} = require("../schema/db")

const productRouter = express.Router();

productRouter.get("/" , async(req ,res) => {

    const products = await productModel.find({})

    res.status(200).json({Products : products})

})

productRouter.get("/search" , async(req,res) => {
    
    try{
    const {category , minPrice , maxPrice , ratings,Search} = req.query;

    const filters = {};

    if(category){

        const categoryName = await categoryModel.findOne({name : category})
        if(categoryName){
            filters.category = categoryName._id;
        }else {
        return res.status(200).json({ products: [] });
  }
    }

    if(minPrice || maxPrice){
        filters.price = {};
        if(minPrice){
            filters.price.$gte = Number(minPrice)
        }
        if(maxPrice){
            filters.price.$lte = Number(maxPrice)
        }
    }
    if(ratings){
        filters.rating = {$gte : Number(ratings)}
    }

    if(Search){
        filters.name = {$regex : Search,
            $options : "i"
        };
    }


    const filteredProduct  = await productModel.find(filters)

    res.status(200).json({RequiredProduct : filteredProduct})
}catch(err){
    res.status(404).json({error : err})
}

}) 


module.exports = {
    productRouter : productRouter
}
