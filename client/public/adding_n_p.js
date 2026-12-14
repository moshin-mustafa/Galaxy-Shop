//  to let admin delete an exsisting product



let main= document.querySelector('#add_main')
let add = document.createElement('button')
add.innerText='Add new products'
    let namee = document.createElement('input')
        let category = document.createElement('input')
        let price = document.createElement('input')
        let stock_quantity = document.createElement('input')
        let image= document.createElement('input')
        let save = document.createElement("button")

        category.placeholder ="Enter category"
        namee.placeholder ="Enter name"
        price.placeholder ="Enter price "
        stock_quantity.placeholder ="Enter Stock Quantity "
        image.placeholder='enter image'
        image.type="file"
      image.setAttribute("accept", "image/jpeg,image/png,image/webp")
main.appendChild(add)
async function addi_product() {
    add.addEventListener('click',()=>{
        // for(let i=0 ; i<4;i++){
            
        // }
        main.appendChild(namee)
        main.appendChild(category)
        main.appendChild(price)
        main.appendChild(stock_quantity)
        main.appendChild(image)
        main.appendChild(save)
        save.innerText="save "
        save.addEventListener('click',async()=>{
            const formdata=new FormData(

                
    // name:namee.value,
    // category:category.value,
    // price:price.value,
    // stock_quantity:stock_quantity.value
            
            )
            formdata.append("name",namee.value)
            formdata.append("category",category.value)
            formdata.append("price",price.value)
            formdata.append("stock_quantity",stock_quantity   .value)
            formdata.append("image",image.files[0])
        let add = await fetch('/adding',{
method:"POST",
body:formdata



})
let add_new_p= await add.json()
if(!add.ok){
    console.log(add_new_p.error)
}


//         })
    })
})
}
addi_product()
