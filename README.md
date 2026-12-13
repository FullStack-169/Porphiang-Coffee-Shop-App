# KaiNamChok Coffee App

เว็บแอปจัดการเมนูสินค้าและรายการสั่งซื้อ แบ่งเป็น Frontend (React) และ Backend REST API (Express) ใช้ MongoDB ผ่าน Mongoose

## เครื่องมือและเทคโนโลยี

- Node.js
- React 19, TypeScript, Vite และ Material UI สำหรับ Frontend
- Express 5, Mongoose 9 และ MongoDB สำหรับ Backend

## วิธีติดตั้ง

1. ติดตั้ง Node.js และเตรียม MongoDB Atlas หรือ MongoDB ที่เข้าถึงได้จากเครื่อง
2. Clone โปรเจกต์และเข้าโฟลเดอร์โปรเจกต์
3. ติดตั้ง dependencies แยกในแต่ละแอป:

   ```bash
   cd Backend
   npm install
   cd ../Frontend
   npm install
   ```

4. ตั้งค่า Environment ตามหัวข้อด้านล่างก่อนเริ่ม Backend

## วิธีตั้งค่า Environment

### Backend

คัดลอก `Backend/.env.example` เป็น `Backend/.env` แล้วแทนค่าตัวอย่างด้วย MongoDB connection string จริง:

```env
MONGODB_URI="mongodb+srv://<DB_USER>:<ENCODED_PASSWORD>@<YOUR_HOST>?retryWrites=true&w=majority"
PORT="3001"
```

เปลี่ยน `<DB_USER>`, `<ENCODED_PASSWORD>`, `<YOUR_HOST>` เป็นข้อมูลตามการตั้งค่า MongoDB

Backend อนุญาต CORS จาก `http://localhost:3000` เป็นค่าเริ่มต้น หากใช้ Frontend จาก origin อื่น ให้กำหนด `ALLOWED_ORIGINS` เป็น origin ที่อนุญาต โดยคั่นหลายค่าด้วย comma เช่น:

```env
ALLOWED_ORIGINS="http://localhost:3000,http://127.0.0.1:3000"
```

### Frontend

Frontend เรียก API ผ่าน `/api` และ Vite จะ proxy คำขอไปยังค่า `SERVER_URI` จาก `Frontend/.env` โดยค่าเริ่มต้นคือ `http://localhost:3001` หากต้องการเปลี่ยน URL ให้คัดลอก `Frontend/.env.example` เป็น `Frontend/.env` แล้วแก้ค่า `SERVER_URI`

## วิธีรัน Frontend และ Backend

เปิด terminal แยกสำหรับแต่ละแอป:

```bash
# Terminal 1
cd Backend
npm run dev
```

```bash
# Terminal 2
cd Frontend
npm run dev
```

เปิดเว็บที่ `http://localhost:3000` และ API อยู่ที่ `http://localhost:3001` ตรวจสถานะ Backend ได้ที่ `http://localhost:3001/health` หากต้องการเพิ่มสินค้าเริ่มต้นลงฐานข้อมูล ให้รัน `npm run seed` จากโฟลเดอร์ `Backend` หลังตั้งค่า `.env` แล้ว

## API

ทุก endpoint ตอบกลับเป็น JSON ยกเว้น `DELETE /api/products/:name` ที่ตอบ `204 No Content` โดยรายการแบบแบ่งหน้ารับ `limit` (ค่าเริ่มต้น 20, ช่วง 1–100), `offset` (ค่าเริ่มต้น 0) และ `search` ค้นหาชื่อภาษาอังกฤษ/ไทยหรือชื่อลูกค้า

| Method | Endpoint | รายละเอียด |
| --- | --- | --- |
| GET | `/health` | ตรวจสถานะ API |
| GET | `/api/products` | รายการสินค้า; รองรับ `limit`, `offset`, `search`, `filterCategory` |
| POST | `/api/products` | เพิ่มสินค้า |
| GET | `/api/products/:name` | ดูสินค้าด้วยชื่อภาษาอังกฤษ |
| PATCH | `/api/products/:name` | แก้ข้อมูลสินค้าบาง field |
| DELETE | `/api/products/:name` | ลบสินค้าด้วยชื่อภาษาอังกฤษ |
| GET | `/api/orders` | รายการบิล; รองรับ `limit`, `offset`, `search` ตามชื่อลูกค้า |
| POST | `/api/orders` | สร้างบิลพร้อมรายการสินค้า |
| GET | `/api/orders/:orderListId` | ดูบิลพร้อมรายการสินค้า ใช้ MongoDB ObjectId |
| GET | `/api/orders/items/:orderId` | ดูรายการสั่งซื้อหนึ่งรายการ ใช้ MongoDB ObjectId |

`filterCategory` รับ `beverage`, `bakery` หรือทั้งคู่คั่น comma เช่น `?filterCategory=beverage,bakery`. ค่าที่ไม่ถูกต้องหรือ body ที่ไม่ผ่าน validation ตอบ `422`; ข้อมูลที่หาไม่พบตอบ `404`; JSON ผิดรูปแบบตอบ `400`; body เกิน 100 KB ตอบ `413`. Error ใช้ `application/problem+json` และมี `requestId`.

### ตัวอย่าง Request/Response

เพิ่มสินค้า:

```http
POST /api/products
Content-Type: application/json
```

```json
{
  "name": "Latte",
  "thaiName": "ลาเต้",
  "description": "กาแฟนุ่มละมุน กลมกล่อม",
  "category": "beverage",
  "price": 60
}
```

```json
{
  "data": {
    "id": "665f1a2b3c4d5e6f78901234",
    "name": "Latte",
    "thaiName": "ลาเต้",
    "description": "กาแฟนุ่มละมุน กลมกล่อม",
    "category": "beverage",
    "price": 60
  }
}
```

ค้นหาเครื่องดื่ม: `GET /api/products?search=latte&filterCategory=beverage&limit=10&offset=0`

```json
{
  "data": [
    {
      "id": "665f1a2b3c4d5e6f78901234",
      "name": "Latte",
      "thaiName": "ลาเต้",
      "description": "กาแฟนุ่มละมุน กลมกล่อม",
      "category": "beverage",
      "price": 60
    }
  ],
  "pagination": {
    "limit": 10,
    "offset": 0,
    "search": "latte",
    "filterCategory": ["beverage"]
  }
}
```

สร้างบิล (ใช้ `product` เป็น ID ของสินค้าที่มีอยู่):

```http
POST /api/orders
Content-Type: application/json
```

```json
{
  "customerName": "สมชาย",
  "orders": [
    { "product": "665f1a2b3c4d5e6f78901234", "quantity": 2 }
  ]
}
```

```json
{
  "data": {
    "id": "665f1a2b3c4d5e6f78901235",
    "customerName": "สมชาย",
    "createdAt": "2026-12-13T10:00:00.000Z",
    "orders": [
      {
        "id": "665f1a2b3c4d5e6f78901236",
        "orderList": "665f1a2b3c4d5e6f78901235",
        "product": {
          "id": "665f1a2b3c4d5e6f78901234",
          "name": "Latte",
          "thaiName": "ลาเต้",
          "description": "กาแฟนุ่มละมุน กลมกล่อม",
          "category": "beverage",
          "price": 60
        },
        "price": 60,
        "quantity": 2
      }
    ]
  }
}
```

ID และเวลาในตัวอย่างเป็นข้อมูลสมมติ; API สร้างค่าจริงจาก MongoDB ขณะบันทึกคำสั่งซื้อ ระบบเก็บ `price` ของรายการสั่งซื้อเป็นราคาปัจจุบันของสินค้า ณ เวลาสร้างบิล

ตัวอย่าง error:

```json
{
  "type": "about:blank",
  "title": "Invalid product fields",
  "status": 422,
  "requestId": "baf1d701-98a0-4c29-9d65-c2a3fc93a22e"
}
```

## Schema / Model

ทุก model ใช้ MongoDB ObjectId เป็น `_id` ภายในและ Mongoose `timestamps` เพิ่ม `createdAt`/`updatedAt`; API แสดง `_id` ในชื่อ `id`.

| Model | Fields | คำอธิบาย |
| --- | --- | --- |
| `Product` | `name` (string, unique), `thaiName` (string, unique), `description` (string), `category` (`beverage`/`bakery`), `price` (number ≥ 0) | ข้อมูลเมนู; ช่องข้อความถูก trim |
| `OrderList` | `customerName` (string) | หัวบิล/ชื่อลูกค้า |
| `Order` | `orderList` (ref `OrderList`), `product` (ref `Product`), `price` (number ≥ 0), `quantity` (integer ≥ 1) | รายการภายในบิล; API เติมข้อมูล `product` ให้ใน response |

## ข้อจำกัดของระบบ

- ไม่มีระบบสมาชิก/ยืนยันตัวตน/กำหนดสิทธิ์; API จัดการเมนูได้โดยตรง
- ไม่มีการชำระเงิน, ตัดสต็อก, คำนวณภาษี/ส่วนลด หรือยกเลิก/แก้ไข/ลบบิล
- การลบสินค้าไม่ได้ลบรายการสั่งซื้อเก่าออก; รายการที่อ้างถึงสินค้าที่ถูกลบอาจคืน `product: null`