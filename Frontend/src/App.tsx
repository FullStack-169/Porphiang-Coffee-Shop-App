import './App.css'

function App() {

  return (
    <>
      <header>
        <h1>กาแฟไก่นำโชค</h1>
        <p id="lede">กาแฟสำหรับคนที่อยากดื่มกาแฟ</p>
      </header>

      <nav aria-label="เมนูหลัก">
        <a href="#coffees">รายการกาแฟ</a>
        <a href="#order">การสั่งซื้อ</a>
      </nav>

      <main>
        <section id="coffees" aria-labelledby="coffees-heading">
          <h2 id="coffees-heading">รายการกาแฟ</h2>
          <div id="coffees-list">
            <article className="coffee-card">
              <h3>เอสเปรสโซ</h3>
              <p><strong>ประเภท:</strong> กาแฟ</p>
              <p><strong>ราคา:</strong> 50 บาท</p>
              <p>เหมาะสำหรับผู้ที่ต้องการกาแฟรสสชาติเข้มข้น มีกลิ่นหอม และเนื้อสัมผัสหนักแน่น</p>
            </article>
            <article className="coffee-card">
              <h3>ลาเต้</h3>
              <p><strong>ประเภท:</strong> กาแฟ</p>
              <p><strong>ราคา:</strong> 60 บาท</p>
              <p>เหมาะสำหรับผู้ที่ต้องการกาแฟรสชาตินุ่มนวล กลมกล่อม ไม่ขมจัด</p>
            </article>
            <article className="coffee-card">
              <h3>มอคค่า</h3>
              <p><strong>ประเภท:</strong> กาแฟ, ช็อกโกแลต</p>
              <p><strong>ราคา:</strong> 60 บาท</p>
              <p>เหมาะสำหรับผู้ที่ต้องการกาแฟรสสชาติกลมกล่อม หวานมัน และดื่มง่าย</p>
            </article>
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

export default App
