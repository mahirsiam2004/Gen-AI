const userModel= require("../models/user.model")
const bcrypt = require('bcryptjs')
const jwt = require("jsonwebtoken")
const tokenBlackListModel = require('../models/blacklist.model')

async function registerUserController(req,res) {
    const {username,email,password} = req.body;

    if(!username || !email || !password){
        return res.status(400).json({
            message : "please enter your credentials"
        })
    }
    const isUserALreadyExits =await userModel.findOne({
        $or:[
            {email},
            {username}
        ]
    })

    if(isUserALreadyExits){
        return res.status(400).json({
            message : "This email or username already exits"
        })
    }

const hash = await bcrypt.hash(password,10);

const user =await userModel.create({
    username,
    email,
    password:hash
})

const token =jwt.sign(
    {id:user._id,
        username:user.username
    },process.env.JWT_KEY,{
        expiresIn:"1d"
    }
)
res.cookie("token",token)

res.status(201).json({
    message : "user registered successfully",
    user:{
        id:user._id,
        username:user.username,
        email:user.email
    }


})

}


async function loginUserController(req,res) {
    const  {email,password} =req.body;
    const user = await userModel.findOne({
        email
    })
    if(!user){
        res.status(400).json({
            message : "invalid email or password"
        })
    }

const isPasswordValid = await bcrypt.compare(password,user.password);

if(!isPasswordValid){
    return res.status(400).json({
            message : "invalid email or password"
        })
}

const token =jwt.sign(
    {id:user._id,
        username:user.username
    },process.env.JWT_KEY,{
        expiresIn:"1d"
    }
)

res.cookie("token",token);
res.status(200).json({
    message : "user loggedIn successfully",
    user:{
        id:user._id,
        username:user.username,
        email:user.email
    }


})

}


async function logoutUserController(req,res) {
    const token = req.cookies.token
    if(token){
        await tokenBlackListModel.create({token})
    }

    res.clearCookie("token")
    re.status(200).json({
        message : "user logged out successfully"
    })
}

module.exports ={registerUserController,loginUserController,logoutUserController}