import { useEffect, useState } from 'react'
import './App.css'
import CoffeeCard from './components/CoffeeCard';

interface Product {
  id: string,
  name: string,
  thaiName: string,
  description: string,
  category: string,
  price: number
}

export default function App() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetch("/api/products").then((res) => {
      if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
      return res.json();
    }).then((json) => setProducts(json.data)).catch((error) => {
      console.error("Failed to fetch products:", error);
    });
  }, [])

  return (
    <>
      <img id="hero" src='src\assets\hero.jpeg'/>

      <main>
        <section id="coffees" aria-labelledby="coffees-heading">
          <h1 id="coffees-heading">การสั่งซื้อ</h1>
          <div id="products-filter">
            <input id="products-text-filter" type='text'/>
            <
          </div>
          <div id="coffees-list">
            {
              products.map((({thaiName, category, price, description, id}: Product) => {
                return (<CoffeeCard key={id} name={thaiName} category={category} price={price} description={description} />);
              }))
            }
          </div>
        </section>

        <section id="order" aria-labelledby="order-heading">
          <h2 id="order-heading">การสั่งซื้อ</h2>
          <form>
            <label htmlFor="customer-name">ชื่อลูกค้า</label>
            <input id="customer-name" name="customerName" type="text" />

            <label htmlFor="menu-item">เครื่องดื่มที่ต้องการ</label>
            <select id="menu-item" name="menuItem">
              <option value="Espresso" >เอสเปรสโซ</option>
              <option value="Latte">ลาเต้</option>
              <option value="Mocha">มอคค่า</option>
            </select>

            <label htmlFor="quantity">จำนวน</label>
            <input id="quantity" name="quantity" type="number" />

            <button type="submit">บันทึก</button>
          </form>
        </section>
      </main>

    </>
  )
}