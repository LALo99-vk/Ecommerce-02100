const express = require("express")
const Fuse = require("fuse.js");
//fuse was used to make search filter easy even if user enters wring name 


const {productModel} = require("../schema/db")
const {categoryModel} = require("../schema/db")

const productRouter = express.Router();

productRouter.get("/" , async(req ,res) => {

    const products = await productModel.find({})

    res.status(200).json({Products : products})

})

productRouter.get("/search" , async(req,res) => {
    
    try{
    const {category , minPrice , maxPrice , ratings, search} = req.query;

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

    const allProducts = await productModel.find({})

    if(search){
//used for making sure even if user enter wrong name it should find 
        const fuse = new Fuse(allProducts , {
            keys : ["name"],
            threshold : 0.4
        })
        const result = fuse.search(search);
        const fuzzyProducts = result.map(r => r.item);


        // filters.name = {$regex : search,
        //     $options : "i"
        // };

        return res.status(200).json({ products: fuzzyProducts });


    }
    const filteredProduct  = await productModel.find(filters)

    res.status(200).json({RequiredProduct : filteredProduct})
}catch(err){
    res.status(404).json({error : err})
}

}) 


productRouter.get("/category/:categoryId" , async(req,res) => {

    const categoryId = req.params.categoryId
    console.log(categoryId)

    try{
        
    const catId = await categoryModel.findById({
        _id : categoryId 
    })

    res.status(200).json({category : catId})
}
catch(err) {
    res.status(403).json({error : err})
}
});



module.exports = {
    productRouter : productRouter
}
