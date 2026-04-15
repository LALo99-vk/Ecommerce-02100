const jwt = require("jsonwebtoken")
const JWT_SECRET_USER = process.env.JWT_SECRET_USER
const JWT_SECRET_ADMIN = process.env.JWT_SECRET_ADMIN


//UserMiddleware used to verify only userss
function userMiddleware(req,res,next) {

    const cookie = req.cookies.token

    if(!cookie){
        return res.status(403).json({message : "Please Login again"})
    }

    const decoded = jwt.verify(cookie , JWT_SECRET_USER)

    try{
    if(decoded){
        req.user = decoded
        next()
    }

    else{
        res.status(403).json({message : "you are not loggedin"})
    }
}catch(err){
 res.status(403).jsom({message : err})
}
}

// admin middle wares used to verify onyl admin credentials
function adminMiddleware(req,res,next) {


    try{
    const adminCookie = req.cookies.token4admin

    if(!adminCookie){
        res.status(403).json({message : "sorry please login again"})
    }

    const decode = jwt.verify(adminCookie , JWT_SECRET_ADMIN)

    if(decode){
        req.admin = decode
        next()
    }
    else{
        res.status(403).json({message : "you are not loggedin"})
    }
}catch(err){
    res.status(404).json({error : err })
    }

}

module.exports = {
    userMiddleware : userMiddleware,
    adminMiddleware : adminMiddleware
}
