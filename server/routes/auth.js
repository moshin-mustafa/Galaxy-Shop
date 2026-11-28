import express from 'express'
import pool from '../database.js';
import bcrypt from 'bcrypt';

import jwt from "jsonwebtoken"

const router = express.Router()

router.get('/register',(req,res)=>{
    res.sendFile('index.html',{root:'public'})
    
})
router.post('/register',async(req,res)=>{
    // res.send("it works")
   try{
const { name, email,password } = req.body;

    if (!name || !email || !password){
return res.status(400).json({
    error: "Bad request"
});

    }
    if (password.length<8){
        return res.status(400).json({
    error: "password too short"
});
}
let hashedPassword= await bcrypt.hash(password,10)
const result = await pool.query(
    'INSERT INTO users(name, email, password_hash, role) VALUES($1, $2, $3, $4) RETURNING name ,email,role',
    [name,email,hashedPassword,'customer'],
  
)

return res.status(201).json({

    name:result.rows[0].name,
    email:result.rows[0].email,
    role:result.rows[0].role
})

// res.json(result.rows)
   }
   catch(err){
    console.error(err);
    if(err.code=='23505'){

        res.status(409).json({ error: 'Email Exisit' });
    }
    else{
        res.status(500).json({ error: 'databseerer' });

    }
   }


})
// router.get('/login',(req,res)=>{
//         res.sendFile('login.html',{root:'public'})
// })
router.post('/login',async(req,res)=>{
// At the end of the project, add a catch block to the login route to handle unexpected errors from database queries and password verification.
try {
    let token
    const{email,password}=req.body
      if (!email || !password) {
            return res.status(400).json({
                error: "Email and password are required"
            });
        }
        const result= await pool.query(
      'SELECT * from users WHERE email=$1 ',
[email]
)


  
if (result.rows.length === 0) {
// Return a response saying the user was not found
return res.status(400).json({
    email:"email was not found",
   
})
}
const isMatch= await bcrypt.compare(password,result.rows[0].password_hash)

  if (isMatch === false) {
            return res.status(401).json({
                error: "Incorrect email or password"
            });
        }
// req.session.userId=result.rows[0].id
req.session.regenerate((err)=>{
    if (err) {
      return  res.status(500).json({
            err:"Internal server error"
        })
    }
req.session.userId=result.rows[0].id
req.session.save((err)=>{
if (err){
     return  res.status(500).json({
            err:"Internal server error"
        })
}
token=jwt.sign(
    {
        userId:result.rows[0].id,
        role:result.rows[0].role,
        tokenVersion: result.rows[0].token_version
    },
    
        process.env.jwt_secret
    ,
    {
expiresIn:"1d"
    }
)

return res.status(200).json({
    id:result.rows[0].id,
    name:result.rows[0].name,
    email:result.rows[0].email,
    role:result.rows[0].role,
    
    token:token
})
})
});



} catch (error) {
    console.log(error)
    res.status(500).json({error:"database server error"})
}
})
router.get('/jwt-profile', varifyToken,(req, res)=> {
    res.json({
        user: req.user
    })});


function isAuthenticated(req, res, next) {
    // Your authentication check goes here

   if (!req.session.userId){
    return res.status(401).json({
        err:"unauth response"
    })
   }
  next();
}
    export function varifyToken(req,res,next) {
    
        if(!req.headers.authorization){
            return  res.status(401).json({
                err:"token does not exsist"
            })
        }
        let check_header= req.headers.authorization.split(' ')[1]
        if (!check_header) {
    return res.status(401).json({
        err: "Token is missing"
    });
}
jwt.verify(check_header,process.env.jwt_secret,async function(err,decoded){

    if(err){
       return res.status(401).json({
            err:"invalid"
        })

    }
    
    req.user=decoded
    try {
    
        const result = await pool.query(
        'SELECT token_version FROM users WHERE id = $1',
        [decoded.userId]);
        if (result.rows.length === 0 ||
    decoded.tokenVersion !== result.rows[0].token_version) {

    return res.status(401).json({
        error: "Token is no longer valid"
    });
    
}
 next()
} catch (error) {
    return res.status(500).json(
       { error:"internal server error"
    }    )
}

       
    
})
            
     
        
        
    }
    

  function authenticateEither(req, res, next) {
    if (req.session.userId) {
        req.user = {
            userId: req.session.userId
        };

        return next();
    }

    return varifyToken(req, res, next);
}
// isAuthenticated()
router.get('/profiles',authenticateEither,async(req,res)=>{
    // res.sendFile('hacked.html',{root:'public'})
    
   let admin= req.user.userId
//   let  {id,name,email,role}=req.body
    admin = await pool.query(
        'select id,name,email,role from users where id=$1 ',
        [admin]
    )
    return res.status(200).json({
        id:admin.rows[0].id,
        name:admin.rows[0].name,
        email:admin.rows[0].email,
        role:admin.rows[0].role
      
    })
})


router.post('/logout', authenticateEither, async (req, res) => {
    try {
        await pool.query(
            `UPDATE users
             SET token_version = token_version + 1
             WHERE id = $1`,
            [req.user.userId]
        );

        req.session.destroy((err) => {
            if (err) {
                return res.status(500).json({
                    error: "Session destruction failed"
                });
            }

            res.clearCookie('Candyland');

            return res.status(200).json({
               logout:"user has been logout"
            });
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            error: "Internal server error"
        });
    }
});


 export default router
