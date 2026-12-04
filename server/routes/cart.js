// handle not null in cart at the end
// Check stock availability.
//to  be able to delete items quntity
// Since you already check that the cart contains items before placing the order, this shouldn't normally happen in your current flow. Still, keep this edge case in mind for later.
import express from 'express'
import pool from '../database.js';
import safepay from '../safepay.js';
import axios from 'axios';
const  router=express.Router()


router.get('/',async(req,res)=>{
    try {
        if (!req.session.userId){
             return res.status(401).json(
               {error:'You must login'} 
            )
        }
        let cart_items= await pool.query(
            '  SELECT cart_items.quantity,cart_items.product_id,products.name,products.category,products.price ,products.img_url from carts inner join cart_items  on carts.id=cart_items.cart_id join products on cart_items.product_id=products.id where user_id =$1',
            [req.session.userId]
        )
    let carts= await pool.query( ' SELECT   sum(products.price*cart_items.quantity) as total FROM cart_items  JOIN products  ON cart_items.product_id=products.id JOIN carts ON cart_items.cart_id = carts.id WHERE carts.user_id=$1 ',
        [req.session.userId])
 
        return res.status(200).json({

           
            total:carts.rows[0].total,
            cart_items:cart_items.rows
        
        })
         
       
    } catch (error) {
        return res.status(500).json({
            error:"internal databse error"
        })
    }
//     finally{
// //  return res.render('cart',)
//     }
})
router.get('/ok',async(req,res)=>{
    res.render('cart')
})
router.post('/adding_product',async(req,res)=>{
    if (!req.session.userId){
        return res.status(401).json(
           {error:'You must login'
            
           },
            
        )
    }
    
    const {product_id,quantity,}= req.body
    if(Number(quantity)<=0 ||Number(product_id)<=0 ||!Number.isInteger(Number(product_id))|| !Number.isInteger(Number(quantity))||!quantity ||!product_id){
        return res.status(400).json({
            error:"Bad request"
        })
    }
let result= await pool.query(
    'SELECT * FROM products WHERE id = $1',
    [product_id]
)
if (result.rows.length===0) {
      return res.status(404).json({
            error:"Not found"
        })
}
// else if (quantity>result.rows[0].stock_quantity){
//      return res.status(400).json({
//             error:"That amount is not avialble"
//         })
// }
let cart_result= await pool.query(
'    SELECT * FROM carts WHERE user_id = $1',
[req.session.userId]
)
let cartid
if (cart_result.rows.length === 0){
      let assign_cart= await pool.query(
      '  INSERT INTO carts (user_id) VALUES ($1) RETURNING  id' ,
      [req.session.userId]
      )
     cartid=assign_cart.rows[0].id
}
else{
    cartid=cart_result.rows[0].id
}
// const items={cart_id}
let existing_item = await pool.query(
    `SELECT quantity
     FROM cart_items
     WHERE cart_id = $1 AND product_id = $2`,
    [cartid, product_id]
);

let total_quantity = quantity;

if (existing_item.rows.length > 0) {
    total_quantity += existing_item.rows[0].quantity;
}

if (total_quantity > result.rows[0].stock_quantity) {
    return res.status(400).json({
        error: "Requested quantity exceeds available stock"
    });
}
let products= await pool.query(
         `INSERT INTO cart_items (cart_id, product_id, quantity)
     VALUES ($1, $2, $3)
     ON CONFLICT (cart_id, product_id)
     DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity
     RETURNING *`,
[cartid,product_id,quantity]
)   


return res.status(200).json({
       message: "Product added to cart successfully",
    cart_item: products.rows[0]
    
}) 
})
router.delete('/delete/:productid',async(req,res)=>{
    try {
        let {productid}=req.params
if (!req.session.userId) {
    return res.status(401).json({
        error: 'You must login'
    });
}
let del= await pool.query(
    'DELETE FROM cart_items WHERE product_id = $1 AND cart_id IN (  SELECT id   FROM carts    WHERE user_id = $2) RETURNING *',
    [productid,req.session.userId]
)
if(del.rows.length>0){
return res.status(200).json({
del:"done"
})
}
else{
 return   res.status(404).json({
error:"no matching item exists"
})
}
}
    // Your database query and result handling
 catch (err) {
     console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
});
    // Handle the unexpected error

router.post('/place_orders',async(req,res)=>{
    let  client
    try {
        if(!req.session.userId){
        return res.status(401).json({
            error:"you are not looged in"
        })
    }
     client = await pool.connect(

)
 await client.query('begin')
    let odr= await client.query(
        'select *from carts where user_id=$1',
        [req.session.userId]
    )
     if (odr.rows.length<=0){
        await client.query('ROLLBACK')
        return res.status(400).json({
            err:"Bad request"
        })
    }
  
    let cart_item= await client.query(
        'SELECT * from cart_items WHERE cart_id=$1',
        [odr.rows[0].id]
    )
   
     if (cart_item.rows.length<=0){
         await client.query('ROLLBACK')
        return res.status(400).json({
            err:"Bad request"
        })
    }
    let productIds = cart_item.rows.map(item => item.product_id)
    let product_price=await client.query(
        'SELECT* from products where id =Any($1)',
        [productIds]
    )
    let total = await client.query(
            'SELECT   sum(products.price*cart_items.quantity) as total FROM cart_items  JOIN products  ON cart_items.product_id=products.id JOIN carts ON cart_items.cart_id = carts.id WHERE carts.user_id=$1 ',
                [req.session.userId]
    )
    let oders_on= await client.query(
        'INSERT INTO orders (user_id, total_price) VALUES ($1, $2) RETURNING id   ',
        [req.session.userId,total.rows[0].total]
    )
    for (let i = 0 ;i<cart_item.rows.length;i++){
        let item=cart_item.rows[i]
let matchedProduct=product_price.rows.find((product)=>{
return product.id===item.product_id
})
let order_save = await client.query(
'insert into order_items(order_id,product_id,quantity,price_at_purchase) values ($1,$2,$3,$4)',
[oders_on.rows[0].id,item.product_id,item.quantity,matchedProduct.price]

)
 
 
    }
  
    // Save the new order ID and convert rupees to paisas
    const orderId = oders_on.rows[0].id;
    const amountInPaisas = Math.round(
        Number(total.rows[0].total) * 100
    );

    // Commit the order before contacting Safepay
    await client.query('COMMIT');

    // Release the database connection
    client.release();
    client = null;

    try {
        // 1. Create a Safepay payment tracker
        const sessionResponse = await safepay.payments.session.setup({
            merchant_api_key: process.env.SAFEPAY_PUBLIC_KEY,
            intent: 'CYBERSOURCE',
            mode: 'payment',
            entry_mode: 'raw',
            currency: 'PKR',
            amount: amountInPaisas,
            metadata: {
                order_id: String(orderId)
            },
            include_fees: false
        });

        const trackerToken = sessionResponse?.data?.tracker?.token;

        if (!trackerToken) {
            throw new Error('Safepay did not return a tracker token');
        }

    const trackerSave = await pool.query(
    `UPDATE orders
     SET payment_tracker = $1
     WHERE id = $2 AND user_id = $3`,
    [trackerToken, orderId, req.session.userId]
);

if (trackerSave.rowCount !== 1) {
    throw new Error('Could not save payment tracker to order');
}

// 3. Generate a temporary authentication token
const authResponse = await axios.post(
    'https://sandbox.api.getsafepay.com/client/passport/v1/token',
    {},
    {
        headers: {
            'X-SFPY-MERCHANT-SECRET': process.env.SAFEPAY_SECRET_KEY,
            'Content-Type': 'application/json'
        },
        timeout: 15000
    }
);

const authToken = authResponse?.data?.data;

        if (!authToken) {
            throw new Error('Safepay did not return an authentication token');
        }

        // 4. Generate the hosted checkout URL
      const checkoutUrl = safepay.checkout.createCheckoutUrl({
    tracker: trackerToken,
    tbt: authToken,
    env: 'sandbox',
    source: 'hosted',
    redirect_url: 'http://localhost:3000/payment/return',
    cancel_url: 'http://localhost:3000/payment/cancel'
});

if (!checkoutUrl || typeof checkoutUrl !== 'string') {
    throw new Error('Safepay did not return a valid checkout URL');
}

        return res.status(201).json({
            message: 'Order created. Continue to Safepay checkout.',
            order_id: orderId,
            checkout_url: checkoutUrl
        });

    } catch (paymentError) {
        console.error(
            'Safepay checkout initialization failed:',
            paymentError.message
        );

        return res.status(502).json({
            error: 'The order was created, but checkout could not be started.',
            order_id: orderId
        });
    }


    } catch (error) {
        try {
            if(client){
 await client.query('ROLLBACK')
        } 
        } catch (rollback) {
          console.error(rollback,"rollback failed")
        }
        console.error('Order placement failed:', error)
       
         return   res.status(500).json({
error:"no matching item exists"
})
    }
    finally{
           if (client) {
        client.release()
    }
    }
})

 export default router