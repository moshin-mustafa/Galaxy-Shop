//future fix total ek dafa dekna chye ha 
let k = document.getElementsByClassName('item');
async function getCart(){
    let cart= fetch('/cart',{
        method:"GET"
    })
    const response = await cart;
    let total
    let cart_items

   let y=document.querySelector("#cart-container")
   y.replaceChildren()
  
    const data = await response.json();

    // The API returns the aggregate cart total as a string from PostgreSQL.
    // Convert it to a number and display it in the static order-summary panel.
    const cartTotal = Number(data.total ?? 0);
    const cartTotalElement = document.querySelector("#cart-total");

    if (cartTotalElement) {
        cartTotalElement.textContent = `Rs. ${cartTotal.toFixed(2)}`;
    }

    // Connect the summary checkout button to the same checkout route.
    let proceed = document.querySelector("#place-order");
    if (proceed) {
        proceed.disabled = data.cart_items.length === 0;
        proceed.onclick = async () => {
            let po = await fetch('/cart/place_orders', {
                method: 'POST'
            });
            let odr_p = await po.json();
            console.log(odr_p);

            if (!po.ok) {
                console.log(odr_p.error || odr_p.err);
                return;
            }

            window.location.href = odr_p.checkout_url;
        };
    }
 console.log(data)

console.log(data.total)

 for(let i =0;i<data.cart_items.length;i++){
let c = document.createElement('div')
y.appendChild(c)
c.setAttribute("class","main-fun cart-item-card")

let button= document.createElement('button')
button.innerText="+"
button.setAttribute("class","quantity-plus 	quantity-increase")

let del= document.createElement('button')
del.innerText="-"
del.setAttribute("class","quantity-plus quantity-decrease")


console.log(c)
let image= document.createElement('img')
image.src=data.cart_items[i].img_url
image.setAttribute("class","cart-item-image")
console.log(image.src)
image.alt="productphoto"
console.log(image)
let name = document.createElement('p')
name.setAttribute("class","main-display name cart-item-name")

name.innerText="Name:"+data.cart_items[i].name
let price = document.createElement('p')

price.setAttribute("class","main-display price cart-item-price")
price.innerText="Price:"+data.cart_items[i].price

let quantity = document.createElement('p')
quantity.setAttribute("class","main-display quantity cart-item-quantity")

quantity.innerText="Quantity:"+data.cart_items[i].quantity
button.addEventListener("click",async()=>{
let add= await fetch('/cart/adding_product',{
    method:"POST",
    headers:{
   'Content-type':'application/json'
    },
    body:JSON.stringify({
        product_id:data.cart_items[i].product_id,
        quantity:1
    })


    

})

let addi_product=await add.json()
if (!add.ok) {
    console.log(addi_product.error,"not noog");
    return;
}
  getCart()
 



})
 del.addEventListener('click',async()=>{
    let dell= await fetch(`/cart/delete/${data.cart_items[i].product_id}`,{
        method:"DELETE",
        headers:{
         'Content-type':'application/json'
        },
        body:JSON.stringify({
            product_id:data.cart_items[i].product_id,
        quantity:1
        })
    })
    
    let del_p= await dell.json()
    if(!dell.ok){
        console.log(del_p.error)
        return
    }
    getCart()
})
let placeorder= document.createElement('button')
placeorder.setAttribute("class","place_order cart-place-order")
placeorder.innerText="place the order"
placeorder.addEventListener('click',async()=>{
    let po= await fetch('/cart/place_orders',{
method:'POST'

})
let odr_p=await po.json()
console.log(odr_p)
if(!po.ok){
    console.log(odr_p.error)
    return
}

       window.location.href = odr_p.checkout_url;

getCart()
})
let category = document.createElement('p')
category.setAttribute("class","main-display category cart-item-category")
category.innerText="Category:"+data.cart_items[i].category
total = document.createElement('p')
total.setAttribute("class","main-display total cart-item-total")
total.innerText="Total:"+data.total
c.appendChild(image)
c.appendChild(name) 
c.appendChild(price)

c.appendChild(quantity)
c.appendChild(button)
c.appendChild(del)
c.appendChild(category)

c.appendChild(total)
c.appendChild(placeorder)
}


  
 


}
getCart()
