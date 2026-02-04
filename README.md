# Questions & Answers API (Express + PostgreSQL)

REST API สำหรับสร้างและจัดการ **คำถาม (questions)** และ **คำตอบ (answers)** ด้วย Node.js, Express และ PostgreSQL
เหมาะสำหรับใช้เป็น backend ของเว็บถาม–ตอบ หรือใช้ฝึกทักษะออกแบบ REST API และเชื่อมต่อฐานข้อมูล

---

## สารบัญ (Table of Contents)

* ภาพรวมโปรเจกต์ (Project Overview)
* เทคโนโลยีที่ใช้ (Tech Stack)
* เริ่มต้นใช้งาน (Getting Started)
* การใช้งาน API (API Usage)

  * Health Check
  * Questions Endpoints
  * Answers Endpoints
* กติกา Validation (Validation Rules)
* โครงสร้างโปรเจกต์ (Project Structure)
* License

---

## ภาพรวมโปรเจกต์ (Project Overview)

**What**

* RESTful API สำหรับ:

  * CRUD `questions`
  * จัดการ `answers` ที่ผูกกับแต่ละ `question`

**Why**

* ใช้เป็น backend skill checkpoint / template ในการฝึก:

  * ออกแบบ REST routes
  * เขียน SQL และทำงานกับ PostgreSQL
  * เชื่อม Node.js กับฐานข้อมูลผ่านไลบรารี `pg`

**How**

* ใช้ Express เป็น web framework
* ใช้ PostgreSQL เก็บข้อมูล
* ใช้ connection pool ของ `pg` เพื่อให้การเชื่อมต่อ DB มีประสิทธิภาพ

---

## เทคโนโลยีที่ใช้ (Tech Stack)

* **Runtime**: Node.js (ES Modules, `"type": "module"`)
* **Framework**: Express
* **Database**: PostgreSQL
* **DB Client**: `pg`
* **Dev Tool**: `nodemon`

---

## เริ่มต้นใช้งาน (Getting Started)

### สิ่งที่ต้องมีมาก่อน (Prerequisites)

* ติดตั้ง **Node.js**
* มี **npm**
* มี **PostgreSQL** ที่รันอยู่ในเครื่อง

### การติดตั้ง (Installation)

```bash
npm install
```

### การตั้งค่า Database (Database Setup)

สร้างตารางอย่างน้อยดังนี้:

```sql
CREATE TABLE questions (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(255) NOT NULL
);

CREATE TABLE answers (
  id SERIAL PRIMARY KEY,
  question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  content TEXT NOT NULL
);
```

> หมายเหตุ: ตรวจสอบให้ชื่อฐานข้อมูลและรหัสผ่านตรงกับที่ตั้งไว้ใน `utils/db.mjs`

### การรันเซิร์ฟเวอร์ (Run the Server)

```bash
npm start
```

ตัวอย่าง scripts ใน `package.json`:

```json
{
  "scripts": {
    "start": "nodemon app.mjs"
  }
}
```

Server จะรันที่:

```
http://localhost:4000
```

---

## การใช้งาน API (API Usage)

### Health Check

**GET** `/test`

**200 OK**

```json
"Server API is working 🚀"
```

---

## Questions Endpoints

Base path: `/questions`

### 1) Create a question

**POST** `/questions`

Body (JSON):

```json
{
  "title": "string",
  "description": "string",
  "category": "string"
}
```

Responses:

* **201 Created**

```json
{ "message": "Question created successfully." }
```

* **400 Bad Request**

```json
{ "message": "Invalid request data." }
```

* **500 Internal Server Error**

```json
{ "message": "Unable to create question." }
```

---

### 2) Get all questions

**GET** `/questions`

Responses:

* **200 OK**

```json
{ "data": [ /* array of questions */ ] }
```

* **500 Internal Server Error**

```json
{ "message": "Unable to fetch questions." }
```

---

### 3) Search questions

**GET** `/questions/search?keywords=...&category=...`

Query params:

* `keywords` (optional): ค้นใน `title` ด้วย `ILIKE`
* `category` (optional): ค้นใน `category` ด้วย `ILIKE`

Behavior:

* มีทั้ง `keywords` และ `category` → filter ตามทั้งคู่
* มีแค่ `keywords` → filter ตาม `title`
* มีแค่ `category` → filter ตาม `category`
* ไม่มีทั้งคู่ → **400 Bad Request**

Responses:

* **200 OK**

```json
{ "data": [ /* filtered questions */ ] }
```

* **400 Bad Request**

```json
{ "message": "Invalid search parameters." }
```

* **500 Internal Server Error**

```json
{ "message": "Unable to fetch a question." }
```

---

### 4) Get a question by ID

**GET** `/questions/:questionId`

Responses:

* **200 OK**

```json
{ "data": { /* question */ } }
```

* **404 Not Found**

```json
{ "message": "Question not found." }
```

* **500 Internal Server Error**

```json
{ "message": "Unable to fetch questions." }
```

---

### 5) Update a question by ID

**PUT** `/questions/:questionId`

Body (JSON) (ใส่ได้บาง field):

```json
{
  "title": "string (optional)",
  "description": "string (optional)",
  "category": "string (optional)"
}
```

Rules:

* ต้องมีอย่างน้อย `title` หรือ `description` อย่างใดอย่างหนึ่ง

Responses:

* **200 OK**

```json
{ "message": "Question updated successfully." }
```

* **400 Bad Request**

```json
{ "message": "Invalid request data." }
```

* **404 Not Found**

```json
{ "message": "Question not found." }
```

* **500 Internal Server Error**

```json
{ "message": "Unable to update question." }
```

---

### 6) Delete a question by ID

**DELETE** `/questions/:questionId`

Responses:

* **200 OK**

```json
{ "message": "Question post has been deleted successfully." }
```

* **404 Not Found**

```json
{ "message": "Question not found." }
```

* **500 Internal Server Error**

```json
{ "message": "Unable to delete question." }
```

---

## Answers Endpoints

Base path: `/questions/:questionId/answers`

### 1) Create an answer for a question

**POST** `/questions/:questionId/answers`

Body (JSON):

```json
{
  "content": "string (max 300 characters)"
}
```

Rules:

* `content` ต้องมีค่า
* `content.length` ≤ 300 ตัวอักษร
* `questionId` ต้องชี้ไปที่คำถามที่มีอยู่จริง

Responses:

* **201 Created**

```json
{ "message": "Answer created successfully." }
```

* **400 Bad Request**

```json
{ "message": "Invalid request data." }
```

* **404 Not Found**

```json
{ "message": "Question not found." }
```

* **500 Internal Server Error**

```json
{ "message": "Unable to create answer." }
```

---

### 2) Get all answers of a question

**GET** `/questions/:questionId/answers`

Behavior:

* ถ้า `questionId` ไม่มีใน `questions` → **404**
* ถ้ามี question แต่ยังไม่มีคำตอบ → `data` เป็น `[]`

Responses:

* **200 OK**

```json
{ "data": [ /* array of answers */ ] }
```

* **404 Not Found**

```json
{ "message": "Question not found." }
```

* **500 Internal Server Error**

```json
{ "message": "Unable to fetch answers." }
```

---

### 3) Delete all answers of a question

**DELETE** `/questions/:questionId/answers`

Behavior:

* เช็คก่อนว่ามี question จริงหรือไม่ → ถ้าไม่มีก็ **404**
* ถ้ามี → ลบ answers ทั้งหมดของคำถามนั้น (idempotent)

Responses:

* **200 OK**

```json
{ "message": "All answers for the question have been deleted successfully." }
```

* **404 Not Found**

```json
{ "message": "Question not found." }
```

* **500 Internal Server Error**

```json
{ "message": "Unable to delete answers." }
```

---

## กติกา Validation (Validation Rules)

**Questions**

* `POST /questions`: ต้องมี `title`, `description`, `category`
* `PUT /questions/:questionId`: ต้องมีอย่างน้อย `title` หรือ `description`

**Answers**

* ต้องมี `content`
* `content.length` ≤ 300
* ทุก endpoint ของ answers ต้องตรวจสอบว่า `questionId` มีอยู่จริงก่อนทำงาน

---

## โครงสร้างโปรเจกต์ (Project Structure)

```
backend-skill-checkpoint-express-server/
  app.mjs                 # Entry point ของ Express app
  package.json
  package-lock.json
  README.md
  utils/
    db.mjs                # PostgreSQL connection pool
  routes/
    questionsRouter.mjs   # /questions endpoints
    answersRouter.mjs     # /questions/:questionId/answers endpoints
```

---

## License

โปรเจกต์นี้ใช้สัญญาอนุญาต ISC ตามที่ระบุใน `package.json`
คุณสามารถใช้งาน แก้ไข และแจกจ่ายได้ภายใต้เงื่อนไขของ ISC License
