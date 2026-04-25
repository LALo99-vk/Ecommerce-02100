const mongoose = require("mongoose")


mongoose.connect(process.env.MONGO_URL)
.then(() => (console.log("mongodb connected")))
.catch((err) => (console.log(`not able to connect due to ${err}`)))

const userSchema = new mongoose.Schema({
    email : {type : String,required :true},
    password : {type : String, required : true,unique : true},
    firstName : {type : String},
    lastName : {type : String},
    contactNumber : {type:String , required :true},

})


const productSchema = new mongoose.Schema({

    name : {type :String},
    description : {type : String},
    price : {type : String},
    imageUrl : {type : String},
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',  // ← Link to Category model
        required: true
    }

})

const categorySchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    description: { type: String }
})


const addressSchema = new mongoose.Schema({
    userID : {
        type : mongoose.Schema.Types.ObjectId,
        ref : 'User',
        required : true
    },
    street : {
        type : String
    },
    city : {type : String },
    state : {type : String },
    pinocode : {type : String },
    country : {type : String },
})



const cartSchema  = new mongoose.Schema({
    userID : {
        type : mongoose.Schema.Types.ObjectId,
        ref : 'User',
        required : true
    },
    items : [{
    productId :  {
        type : mongoose.Schema.Types.ObjectId,
        ref : "Product",
        required : true
    },
    quantity : {type : Number,
        min : 1
    },
}],
    createdAt: {
    type: Date,
    default: Date.now
  },

})


const adminSchema = new mongoose.Schema({
    email : {type : String,required :true},
    password : {type : String, required : true,unique : true},
    firstName : {type : String},
    contactNumber : {type:String , required :true},

})

const userModel = mongoose.model("User", userSchema)
const productModel = mongoose.model("Product" , productSchema)
const categoryModel = mongoose.model("Category" , categorySchema)
const addressModel = mongoose.model("Addresses" , addressSchema)
const cartModel = mongoose.model("Cart" , cartSchema)
const adminModel = mongoose.model("admin", adminSchema)



module.exports = ({
    userModel : userModel,
    productModel : productModel,
    categoryModel : categoryModel,
    addressModel : addressModel,
    cartModel :cartModel,
    adminModel : adminModel

})
